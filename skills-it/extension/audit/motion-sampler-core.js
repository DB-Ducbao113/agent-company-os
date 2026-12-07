(() => {
  const key = Symbol.for('rebuild-lens.motion-sampler.v1');
  if (Object.hasOwn(globalThis, key)) return;

  // Explicit observation only. The caller supplies targets resolved in the authorized source document.
  const MAX_TARGETS = 50;
  const MAX_DURATION_MS = 60000;
  const SAMPLE_INTERVAL_MS = 100;
  const VIDEO_INTERVAL_MS = 1000;
  const SAMPLE_WORK_MS = 8;
  const MAX_EVENTS = 2000;
  const CHUNK_INTERVAL_MS = 1000;
  const CHUNK_BYTES = 256 * 1024 - 2048;
  const SESSION_BYTES = 8 * 1024 * 1024;
  const NODE_KEY = /^[A-Za-z0-9_-]{1,96}$/;
  const VIDEO_EVENTS = ['loadstart','emptied','loadedmetadata','resize','playing','pause','waiting','ended','error'];
  const encoder = new TextEncoder();
  const bytes = value => encoder.encode(JSON.stringify(value)).byteLength;
  const emptyChunk = () => ({samples:[],events:[],gaps:[]});
  const EMPTY_CHUNK_BYTES = bytes(emptyChunk());

  function styleValue(value) {
    if (/\burl\s*\(|(?:https?|data|blob):/i.test(value)) return {kind:'redacted',reason:'URL_REDACTED'};
    if (value.length > 256) return {kind:'unavailable',reason:'STYLE_VALUE_LIMIT'};
    return value;
  }

  function measurement(view, node) {
    const {x,y,width,height} = node.getBoundingClientRect();
    const style = view.getComputedStyle(node);
    const opacity = Number.parseFloat(style.opacity);
    const properties = {
      rect:{x,y,width,height}, opacity:Number.isFinite(opacity) ? opacity : null,
      transform:styleValue(style.transform), transformOrigin:styleValue(style.transformOrigin),
      filter:styleValue(style.filter), clipPath:styleValue(style.clipPath)
    };
    const visible = style.visibility === 'visible' && opacity > 0 && width > 0 && height > 0 &&
      x < view.innerWidth && y < view.innerHeight && x + width > 0 && y + height > 0;
    return {properties,visible};
  }

  function startMotionSampler(document, {targets, durationMs = 30000, onChunk}) {
    const view = document.defaultView;
    if (!view || view.top !== view || typeof onChunk !== 'function' || !Array.isArray(targets) ||
        !targets.length || targets.length > MAX_TARGETS || !Number.isSafeInteger(durationMs) ||
        durationMs < 1 || durationMs > MAX_DURATION_MS) throw new TypeError('Invalid observation selection.');
    const tracks = new Map();
    const selectedNodes = new Set();
    let selectedVideos = 0;
    for (const {nodeKey,node,allowVideo=true} of targets) {
      if (typeof nodeKey !== 'string' || !NODE_KEY.test(nodeKey) || tracks.has(nodeKey) ||
          selectedNodes.has(node) || node?.nodeType !== 1 ||
          !node.isConnected || node.ownerDocument !== document) throw new TypeError('Invalid observation target.');
      const video = node instanceof view.HTMLVideoElement;
      tracks.set(nodeKey, {node,lastAt:-Infinity,cleanup:[],videoEnabled:video && allowVideo && ++selectedVideos <= 4,
        videoRequest:null,videoFrame:null,lastVideoAt:-Infinity,videoObserved:false,
        videoSource:'',sourceRevision:0,intrinsicWidth:0,intrinsicHeight:0,unwatchVideo:null});
      selectedNodes.add(node);
    }

    const start = view.performance.now();
    const startWall = Date.now();
    const startedAt = new Date(startWall).toISOString();
    const now = () => view.performance.now() - start;
    const expired = () => now() >= durationMs || Date.now() - startWall >= durationMs;
    const stamp = () => Math.min(durationMs, now());
    const limits = new Set();
    if (selectedVideos > 4) limits.add('VIDEO_TARGET_LIMIT');
    let frame = null, timer = null, closing = false, delivery = Promise.resolve(), deliveryFailed = false;
    let chunk = emptyChunk(), currentBytes = EMPTY_CHUNK_BYTES, totalBytes = 0, sequence = 0, delivered = 0;
    let eventCount = 0, lastScroll = -Infinity, lastTick = -Infinity, lastFlush = 0, slowTicks = 0;
    let paused = false;
    let gap = document.hidden ? {startMs:0,reason:'DOCUMENT_HIDDEN'} : null;
    let resolveFinished;
    const finished = new Promise(resolve => { resolveFinished = resolve; });

    function flush() {
      if (currentBytes === EMPTY_CHUNK_BYTES) return;
      const snapshot = chunk;
      const chunkSequence = sequence++;
      totalBytes += bytes(snapshot);
      chunk = emptyChunk();
      currentBytes = EMPTY_CHUNK_BYTES;
      lastFlush = now();
      delivery = delivery.then(async () => {
        if (deliveryFailed) return;
        await onChunk({sequence:chunkSequence,chunk:snapshot});
        delivered++;
      }).catch(() => {
        deliveryFailed = true;
        limits.add('CHUNK_WRITE_FAILED');
        finish('failed');
      });
    }

    function append(group, value, ending = false) {
      const size = bytes(value) + 1;
      if (currentBytes + size > CHUNK_BYTES) flush();
      if (totalBytes + currentBytes + size > SESSION_BYTES || currentBytes + size > CHUNK_BYTES) {
        limits.add('OBSERVATION_BYTE_LIMIT');
        if (!ending) finish('completed');
        return false;
      }
      chunk[group].push(value);
      currentBytes += size;
      return true;
    }

    function clearScheduledFrame() {
      if (frame !== null) view.cancelAnimationFrame(frame);
      frame = null;
    }

    function closeGap(ending = false) {
      if (!gap) return;
      const endMs = stamp();
      if (endMs > gap.startMs) append('gaps', {...gap,endMs}, ending);
      gap = null;
    }

    function cancelVideoFrame(track) {
      if (track.videoRequest !== null) track.node.cancelVideoFrameCallback(track.videoRequest);
      track.videoRequest = null;
      track.videoFrame = null;
    }

    function requestVideoFrame(track) {
      if (track.videoRequest !== null || now() - track.lastVideoAt < VIDEO_INTERVAL_MS) return;
      const node = track.node;
      if (typeof node.requestVideoFrameCallback !== 'function' || typeof node.cancelVideoFrameCallback !== 'function') {
        limits.add('VIDEO_FRAME_CALLBACK_UNAVAILABLE');
        return;
      }
      track.videoRequest = node.requestVideoFrameCallback((_timestamp,metadata) => {
        track.videoRequest = null;
        if (closing || paused || document.hidden || expired() || !node.isConnected || node.paused || node.ended ||
            node.currentSrc !== track.videoSource) return;
        const {width,height,mediaTime} = metadata;
        if (![width,height].every(value=>Number.isSafeInteger(value)&&value>0) ||
            !Number.isFinite(mediaTime) || mediaTime < 0) return;
        const observedAtMs = now();
        track.lastVideoAt = observedAtMs;
        track.videoFrame = {width,height,mediaTime,observedAtMs,sourceRevision:track.sourceRevision};
      });
    }

    function observeVideo(nodeKey, track, signal) {
      if (closing || paused || document.hidden || !track.node.isConnected) return;
      const {currentSrc,videoWidth,videoHeight,currentTime,readyState} = track.node;
      const sizeChanged = videoWidth !== track.intrinsicWidth || videoHeight !== track.intrinsicHeight;
      const sourceChanged = currentSrc !== track.videoSource;
      if (sourceChanged || sizeChanged || signal === 'emptied') cancelVideoFrame(track);
      if (sourceChanged) {
        track.videoSource = currentSrc;
        track.sourceRevision += 1;
      }
      track.intrinsicWidth = videoWidth;
      track.intrinsicHeight = videoHeight;
      if (!sourceChanged && !sizeChanged && !signal) return;
      const details = {sourceRevision:track.sourceRevision,intrinsicWidth:videoWidth,intrinsicHeight:videoHeight,
        mediaTime:readyState >= 1 && Number.isFinite(currentTime) && currentTime >= 0 ? currentTime : null};
      if (sourceChanged) event('video',nodeKey,{signal:'source-change',...details});
      if (signal || (sizeChanged && !sourceChanged)) event('video',nodeKey,{signal:signal || 'snapshot',...details});
    }

    function stopWatchingVideo(track) {
      cancelVideoFrame(track);
      track.unwatchVideo?.();
      track.unwatchVideo = null;
    }

    function watchVideo(nodeKey, track) {
      if (track.unwatchVideo) return;
      const listener = signal => { if (signal.isTrusted) observeVideo(nodeKey,track,signal.type); };
      for (const type of VIDEO_EVENTS) track.node.addEventListener(type,listener,{passive:true});
      track.unwatchVideo = () => {
        for (const type of VIDEO_EVENTS) track.node.removeEventListener(type,listener);
      };
    }

    function finish(status, reason) {
      if (closing) return finished;
      closing = true;
      if (reason) limits.add(reason);
      const elapsedMs = stamp();
      const endedAt = new Date().toISOString();
      clearScheduledFrame();
      view.clearTimeout(timer);
      document.removeEventListener('visibilitychange', visibility);
      view.removeEventListener('pagehide', pagehide);
      view.removeEventListener('scroll', scroll);
      for (const track of tracks.values()) {
        if (track.videoEnabled && !track.videoObserved) limits.add('VIDEO_FRAME_NOT_OBSERVED');
        for (const cleanup of track.cleanup) cleanup();
      }
      tracks.clear();
      closeGap(true);
      flush();
      void delivery.then(() => resolveFinished({
        status:deliveryFailed ? 'failed' : status, startedAt, endedAt, elapsedMs,
        chunks:delivered, eventCount, limitations:[...limits]
      }));
      return finished;
    }

    function schedule() {
      if (!closing && frame === null && !document.hidden && !paused) frame = view.requestAnimationFrame(tick);
    }

    function tick() {
      frame = null;
      if (closing) return;
      if (expired()) { finish('completed'); return; }
      if (document.hidden || paused) return;
      const tickStart = now();
      if (tickStart - lastTick >= SAMPLE_INTERVAL_MS) {
        if (Number.isFinite(lastTick) && tickStart - lastTick > 2 * SAMPLE_INTERVAL_MS &&
            !append('gaps', {startMs:lastTick + SAMPLE_INTERVAL_MS,endMs:tickStart,reason:'SAMPLE_DELAYED'})) return;
        lastTick = tickStart;
        let exhausted = false;
        for (const [nodeKey,track] of tracks) {
          if (!track.node.isConnected || track.node.ownerDocument !== document) {
            for (const cleanup of track.cleanup) cleanup();
            tracks.delete(nodeKey);
            limits.add('TARGET_DETACHED');
            continue;
          }
          const tMs = now();
          if (expired()) { finish('completed'); return; }
          if (tMs - tickStart >= SAMPLE_WORK_MS) { exhausted = true; break; }
          if (tMs - track.lastAt < SAMPLE_INTERVAL_MS) continue;
          try {
            const {properties,visible} = measurement(view, track.node);
            if (track.videoEnabled) {
              observeVideo(nodeKey,track);
              if (closing) return;
              if (!visible || track.node.paused || track.node.ended) cancelVideoFrame(track);
              else {
                if (track.videoFrame) {
                  properties.videoFrame = track.videoFrame;
                  track.videoFrame = null;
                }
                requestVideoFrame(track);
              }
            }
            track.lastAt = tMs;
            if (!append('samples', {nodeKey,tMs,properties})) return;
            if (properties.videoFrame) track.videoObserved = true;
          } catch { limits.add('SAMPLE_READ_FAILED'); }
        }
        if (!tracks.size) { finish('interrupted','TARGETS_LOST'); return; }
        slowTicks = exhausted || now() - tickStart >= SAMPLE_WORK_MS ? slowTicks + 1 : 0;
        if (slowTicks) limits.add('TICK_WORK_LIMIT');
        if (slowTicks >= 3) { finish('completed','OBSERVATION_WORK_LIMIT'); return; }
      }
      if (now() - lastFlush >= CHUNK_INTERVAL_MS) flush();
      schedule();
    }

    function event(type, nodeKey, details = {}) {
      if (closing || document.hidden || paused) return;
      if (expired()) { finish('completed'); return; }
      if (eventCount >= MAX_EVENTS) { limits.add('OBSERVATION_EVENT_LIMIT'); return; }
      if (append('events', {type,nodeKey,tMs:now(),...details})) eventCount++;
    }

    function scroll(signal) {
      if (!signal.isTrusted) return;
      const at = now();
      if (at - lastScroll < SAMPLE_INTERVAL_MS) return;
      lastScroll = at;
      event('scroll', null, {scrollX:view.scrollX,scrollY:view.scrollY});
    }

    function visibility(signal) {
      if (!signal.isTrusted || closing) return;
      if (expired()) { finish('completed'); return; }
      if (document.hidden) suspend('DOCUMENT_HIDDEN');
      else resumeWhenVisible();
    }

    function suspend(reason) {
      gap ??= {startMs:stamp(),reason};
      clearScheduledFrame();
      for (const track of tracks.values()) if (track.videoEnabled) stopWatchingVideo(track);
      flush();
    }

    function resumeWhenVisible() {
      if (document.hidden || paused) return;
      closeGap();
      lastTick = -Infinity;
      for (const [nodeKey,track] of tracks) if (track.videoEnabled) watchVideo(nodeKey,track);
      schedule();
    }

    function pagehide(signal) {
      if (signal.isTrusted) finish('interrupted','DOCUMENT_LOST');
    }

    for (const [nodeKey,track] of tracks) {
      if (track.videoEnabled) {
        track.cleanup.push(() => stopWatchingVideo(track));
        if (!document.hidden) watchVideo(nodeKey,track);
      }
      for (const type of ['pointerenter','pointerleave','click']) {
        const listener = signal => {
          if (signal.isTrusted && track.node.isConnected) event(type,nodeKey);
        };
        track.node.addEventListener(type, listener, {passive:true});
        track.cleanup.push(() => track.node.removeEventListener(type, listener));
      }
    }
    document.addEventListener('visibilitychange', visibility);
    view.addEventListener('pagehide', pagehide);
    view.addEventListener('scroll', scroll, {passive:true});
    timer = view.setTimeout(() => finish('completed'), durationMs);
    schedule();
    return Object.freeze({
      finished,
      probe(nodeKey) {
        const atMs = stamp();
        const tracked = tracks.get(nodeKey);
        if (closing || expired() || document.hidden || !tracked?.node.isConnected) return {atMs,geometry:null};
        const {x,y,width,height} = tracked.node.getBoundingClientRect();
        const geometry = {rect:{x,y,width,height}, viewport:{
          width:view.innerWidth,height:view.innerHeight,dpr:view.devicePixelRatio,scrollX:view.scrollX,scrollY:view.scrollY
        }};
        const node = tracked.node;
        const mediaTime = node instanceof view.HTMLVideoElement && node.readyState >= 1 && Number.isFinite(node.currentTime)
          ? node.currentTime : null;
        const animations = node.getAnimations?.() ?? [];
        let animationPhase = null;
        if (animations.length === 1 && animations[0].effect) {
          const {effect,playState} = animations[0];
          const {progress,currentIteration} = effect.getComputedTiming();
          const {direction} = effect.getTiming();
          if (Number.isFinite(progress) && Number.isFinite(currentIteration)) {
            animationPhase = {source:'WebAnimations',progress,currentIteration,direction,playState};
          }
        }
        const preferences = {
          colorScheme:view.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light',
          reducedMotion:view.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'reduce' : 'no-preference',
          locale:view.navigator.language || null
        };
        return {atMs, sampleAtMs:stamp(), geometry, mediaTime, animationPhase, preferences};
      },
      pause() {
        if (closing || paused) return;
        paused = true;
        suspend('USER_PAUSED');
      },
      resume() {
        if (closing || !paused) return;
        paused = false;
        if (expired()) finish('completed');
        else resumeWhenVisible();
      },
      stop:() => finish('completed'),
      cancel:() => finish('cancelled')
    });
  }

  Object.defineProperty(globalThis, key, {value: startMotionSampler});
})();
