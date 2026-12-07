// Read browser-provided metadata in the isolated world while the inventory owns the time budget.
(() => {
  const key = Symbol.for('rebuild-lens.inventory-detectors.v1');
  if (Object.hasOwn(globalThis, key)) return;

  const SEMANTIC_REGIONS = new Set(['main','section','article','header','footer','nav','aside']);
  const LAYOUT_PROPERTIES = ['display','position','flexDirection','flexWrap','justifyContent','alignItems',
    'rowGap','columnGap','overflowX','overflowY'];
  const TYPE_PROPERTIES = ['fontFamily','fontSize','fontWeight','fontStyle','lineHeight','letterSpacing','textAlign','color'];
  const DEPTH_PROPERTIES = ['perspective','perspectiveOrigin','transform','transformOrigin','transformStyle',
    'backfaceVisibility','rotate','translate'];
  const DECLARATION_PROPERTIES = ['animationName','animationDuration','animationDelay','animationIterationCount',
    'animationTimingFunction','transitionProperty','transitionDuration','transitionDelay','transitionTimingFunction'];
  const MAX_ANIMATIONS = 100;
  const MAX_EFFECT_KEYFRAMES = 200;
  const MAX_SCAN_KEYFRAMES = 1000;
  const MAX_VIDEOS = 50;

  function cssValue(value) {
    return typeof value === 'string' && value.length > 0 && value.length <= 160 ? value : null;
  }

  function pickCss(source, names) {
    return Object.fromEntries(names.map(name => [name, cssValue(source[name])]));
  }

  function trackWidths(value) {
    const serialized = value.replace(/\[[^\]]*\]/g, '').trim();
    if (serialized === 'none') return [];
    const tokens = serialized.split(/\s+/);
    return tokens.length <= 50 && tokens.every(token => /^\d+(?:\.\d+)?px$/.test(token))
      ? tokens.map(Number.parseFloat) : null;
  }

  function layoutStyle(style) {
    const layout = pickCss(style, LAYOUT_PROPERTIES);
    return {...layout,
      columnTracksPx: style.display.includes('grid') ? trackWidths(style.gridTemplateColumns) : null,
      rowTracksPx: style.display.includes('grid') ? trackWidths(style.gridTemplateRows) : null};
  }

  function dimensionsLabel(width, height) {
    if (!width || !height) return 'unknown';
    const portrait = height > width;
    const long = Math.max(width, height);
    const short = Math.min(width, height);
    if (long === 3840 && short === 2160) return portrait ? 'UHD_4K_PORTRAIT' : 'UHD_4K';
    if (long === 4096 && short === 2160) return portrait ? 'DCI_4K_PORTRAIT' : 'DCI_4K';
    return 'other';
  }

  function numeric(value) {
    if (typeof value !== 'number') return null;
    if (Number.isFinite(value)) return value;
    return {kind:'non-finite', value: Number.isNaN(value) ? 'nan' : value > 0 ? 'positive-infinity' : 'negative-infinity'};
  }

  function timingValue(value, view) {
    if (value === 'auto') return value;
    if (view.CSSUnitValue && value instanceof view.CSSUnitValue) {
      return Number.isFinite(value.value) ? {kind:'css-numeric',value:value.value,unit:value.unit} : null;
    }
    return numeric(value);
  }

  function mediaSource(raw, base) {
    if (!raw) return {sourceType:'absent', url:null};
    let url;
    try { url = new URL(raw, base); } catch { return {sourceType:'unavailable', url:null}; }
    if (!['https:','http:'].includes(url.protocol)) {
      const scheme = url.protocol.slice(0, -1);
      return {sourceType:['blob','data'].includes(scheme) ? scheme : 'unsupported', url:null};
    }
    const sourceType = /\.m3u8$/i.test(url.pathname) ? 'hls-url-hint'
      : /\.mpd$/i.test(url.pathname) ? 'dash-url-hint' : 'http';
    if (url.search || url.username || url.password) return {sourceType, url:null};
    url.hash = '';
    return {sourceType, url: url.href.length <= 400 ? url.href : null};
  }

  function mediaMetadata(video, style) {
    const base = video.baseURI;
    const candidates = [];
    for (let index = 0; index < Math.min(video.children.length, 8); index++) {
      const child = video.children[index];
      if (child.localName === 'source') candidates.push(mediaSource(child.getAttribute('src'), base));
    }
    const width = video.videoWidth || null;
    const height = video.videoHeight || null;
    return {
      intrinsicWidth:width, intrinsicHeight:height, dimensionsLabel:dimensionsLabel(width, height),
      declaredSource:mediaSource(video.getAttribute('src'),base),
      selectedSource:video.srcObject ? {sourceType:'provider-object',url:null} : mediaSource(video.currentSrc,base),
      sources:candidates, poster:mediaSource(video.getAttribute('poster'),base),
      declarations:{autoplay:video.autoplay, loop:video.loop, muted:video.defaultMuted, controls:video.controls,
        playsInline:video.playsInline, preload:cssValue(video.preload)},
      playback:{paused:video.paused, muted:video.muted, ended:video.ended, readyState:video.readyState,
        networkState:video.networkState, currentTime:numeric(video.currentTime), duration:numeric(video.duration),
        errorCode:video.error?.code ?? null},
      display:pickCss(style,['objectFit','objectPosition','aspectRatio','overflowX','overflowY','opacity','transform'])
    };
  }

  function animationTiming(animation, view) {
    const effect = animation.effect;
    const declared = effect.getTiming();
    const computed = effect.getComputedTiming();
    const source = view.CSSAnimation && animation instanceof view.CSSAnimation ? 'css-animation'
      : view.CSSTransition && animation instanceof view.CSSTransition ? 'css-transition' : 'waapi';
    return {
      source, name:cssValue(animation.animationName ?? animation.transitionProperty),
      playState:animation.playState, playbackRate:numeric(animation.playbackRate),
      currentTime:timingValue(animation.currentTime, view), startTime:timingValue(animation.startTime, view),
      declared:{
        delay:numeric(declared.delay), endDelay:numeric(declared.endDelay), duration:timingValue(declared.duration,view),
        iterations:numeric(declared.iterations), iterationStart:numeric(declared.iterationStart),
        easing:cssValue(declared.easing), direction:cssValue(declared.direction), fill:cssValue(declared.fill)
      },
      computed:{
        duration:timingValue(computed.duration,view), activeDuration:numeric(computed.activeDuration),
        progress:numeric(computed.progress), currentIteration:numeric(computed.currentIteration),
        localTime:timingValue(computed.localTime,view)
      }
    };
  }

  function detectorsForScan(view, limitations) {
    const byNode = new WeakMap();
    let remainingKeyframes = MAX_SCAN_KEYFRAMES;
    let remainingVideos = MAX_VIDEOS;
    return {
      initialize(document, targets) {
        if (typeof document.getAnimations !== 'function') {
          limitations.add('ANIMATION_API_UNAVAILABLE');
          return;
        }
        const allowed = new Set(targets);
        const animations = document.getAnimations();
        if (animations.length > MAX_ANIMATIONS) limitations.add('ANIMATION_LIMIT');
        for (const animation of animations.slice(0, MAX_ANIMATIONS)) {
          const node = animation.effect?.target;
          if (!allowed.has(node)) continue;
          if (!byNode.has(node)) byNode.set(node, []);
          byNode.get(node).push(animation);
        }
      },
      sample(node, style, tMs) {
        const layout = layoutStyle(style);
        const type = pickCss(style, TYPE_PROPERTIES);
        const depth = /^matrix3d\(/.test(style.transform) || style.perspective !== 'none' ||
          style.transformStyle === 'preserve-3d' || /^(?:x|y|[-+\d.]+\s+[-+\d.]+\s+[-+\d.]+)\s/.test(style.rotate)
          ? pickCss(style, DEPTH_PROPERTIES) : null;
        const canvas = node instanceof view.HTMLCanvasElement
          ? {backingWidth:node.width, backingHeight:node.height} : null;
        let media = null;
        if (node instanceof view.HTMLVideoElement) {
          if (remainingVideos-- > 0) media = mediaMetadata(node, style);
          else limitations.add('VIDEO_LIMIT');
        }
        const declaration = style.animationName !== 'none' ||
          style.transitionDuration.split(',').some(value => Number.parseFloat(value) > 0)
          ? pickCss(style, DECLARATION_PROPERTIES) : null;
        const motion = [];
        for (const animation of byNode.get(node) ?? []) {
          const timing = animationTiming(animation, view);
          const frames = animation.effect.getKeyframes?.();
          const limit = Math.min(remainingKeyframes, MAX_EFFECT_KEYFRAMES);
          if (frames && frames.length > limit) limitations.add('KEYFRAME_LIMIT');
          const keyframes = (frames ?? []).slice(0, limit).map(frame => ({
            offset:numeric(frame.offset), computedOffset:numeric(frame.computedOffset),
            ...pickCss(frame, ['easing','composite','opacity','transform'])
          }));
          remainingKeyframes -= keyframes.length;
          motion.push({...timing, keyframes});
        }
        return {layout, type, depth, canvas, media, declaration, motion, tMs};
      }
    };
  }

  function findingsFromInventory(inventory) {
    const nodes = new Map(inventory.nodes.map(node => [node.nodeKey, node]));
    const samples = new Map(inventory.styles.filter(row => row.facts).map(row => [row.nodeKey, row]));
    const regionFor = new Map();
    const regions = new Map();
    const evidence = [];
    const findings = [];

    for (const node of inventory.nodes) {
      const sample = samples.get(node.nodeKey);
      const ownRegion = sample && (SEMANTIC_REGIONS.has(node.tag) || /grid|flex/.test(sample.display));
      regionFor.set(node.nodeKey, ownRegion ? node.nodeKey : regionFor.get(node.parentKey) ?? null);
    }

    for (const sample of samples.values()) {
      const {nodeKey, rect, facts} = sample;
      const sourceKey = regionFor.get(nodeKey) ?? nodeKey;
      const regionId = 'region_' + sourceKey;
      if (!regions.has(regionId)) {
        const owner = samples.get(sourceKey);
        const tag = nodes.get(sourceKey).tag;
        regions.set(regionId, {id:regionId, nodeKey:sourceKey, role:SEMANTIC_REGIONS.has(tag) ? tag : 'element',
          rect:owner.rect, nodeKeys:[sourceKey], limitations:[]});
      }
      if (nodeKey !== sourceKey) regions.get(regionId).nodeKeys.push(nodeKey);

      function fact(api, property, value, unit = null, limitations = []) {
        const id = 'fact_' + (evidence.length + 1);
        evidence.push({id, nodeKey, tMs:facts.tMs, api, property, value, unit, dataPointer:null, limitations});
        return {source:'self', sourceId:null, evidenceId:id};
      }
      function finding(kind, claim, evidenceRefs, tier = 'measured', limitations = []) {
        findings.push({id:'finding_' + (findings.length + 1), regionId, nodeKeys:[nodeKey], kind, claim, tier,
          evidenceRefs, counterEvidenceRefs:[], limitations, methodVersion:'detectors-v1'});
      }

      const geometry = fact('getBoundingClientRect','borderBox',rect,'css-px');
      finding('layout', 'Đã đo bố cục và kiểu chữ', [
        geometry, fact('getComputedStyle','layout',facts.layout), fact('getComputedStyle','typography',facts.type)
      ]);
      if (facts.media) {
        const missing = facts.media.dimensionsLabel === 'unknown';
        finding('media', missing ? 'Chưa có kích thước video nội tại' : 'Đã đo metadata video',
          [geometry, fact('HTMLVideoElement','videoMetadata',facts.media)], missing ? 'unknown' : 'measured',
          missing ? ['VIDEO_METADATA_UNAVAILABLE'] : ['FRAME_SIZE_NOT_SAMPLED']);
      }
      if (facts.canvas) {
        finding('depth','Đã đo vùng canvas và bộ đệm hình ảnh',
          [geometry, fact('HTMLCanvasElement','backingSize',facts.canvas,'canvas-px')], 'measured', ['RENDERER_UNKNOWN']);
      }
      if (facts.depth) {
        finding('depth','Đã đo thuộc tính CSS liên quan đến chiều sâu',
          [fact('getComputedStyle','cssDepth',facts.depth)], 'measured', ['VISUAL_DEPTH_NOT_OBSERVED']);
      }
      if (facts.declaration || facts.motion.length) {
        const refs = [];
        if (facts.declaration) refs.push(fact('getComputedStyle','animationDeclaration',facts.declaration));
        if (facts.motion.length) refs.push(fact('Document.getAnimations','animations',facts.motion));
        finding('motion','Đã đọc khai báo hoặc trạng thái animation hiện tại',refs,'measured',
          ['INTERACTION_NOT_OBSERVED']);
      }
    }
    return {regions:[...regions.values()], evidence, findings};
  }

  Object.defineProperty(globalThis, key, {
    value: Object.freeze({detectorsForScan, findingsFromInventory})
  });
})();
