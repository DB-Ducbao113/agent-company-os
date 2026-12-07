// Loaded as a classic script in the extension isolated world.
(() => {
  const coreKey = Symbol.for('rebuild-lens.inventory-core.v1');
  if (Object.hasOwn(globalThis, coreKey)) return;

  const ELEMENT_LIMIT = 5000;
  const STYLE_LIMIT = 200;
  const WORK_LIMIT_MS = 300;
  const WALL_LIMIT_MS = 2000;
  const TARGET_BATCH_MS = 8;
  const EXCLUDED = new Set(['html','head','body','script','style','meta','link','title','template','noscript']);
  const PRIORITY = new Set(['main','section','article','header','footer','nav','aside','video','canvas','svg','img']);

  function aborted() { return new DOMException('Inventory interrupted.', 'AbortError'); }

  function inventoryTag(element) {
    const value = element.localName.toLowerCase();
    return /^[a-z][a-z0-9-]{0,63}$/.test(value) ? value : 'unknown';
  }

  function dimensions(view) {
    const {innerWidth: width, innerHeight: height, devicePixelRatio: dpr, scrollX, scrollY} = view;
    if (![width,height,dpr,scrollX,scrollY].every(Number.isFinite) || width <= 0 || height <= 0 || dpr <= 0) {
      throw new Error('Viewport is unavailable.');
    }
    return {width,height,dpr,scrollX,scrollY};
  }

  function measure(view, element, nodeKey, detectors, timestamp) {
    const style = view.getComputedStyle(element);
    const {x,y,width,height} = element.getBoundingClientRect();
    if (![x,y,width,height].every(Number.isFinite) || width < 0 || height < 0) return null;
    const result = {nodeKey, rect:{x,y,width,height}, display:style.display, position:style.position, visibility:style.visibility};
    if (detectors) result.facts = detectors.sample(element, style, timestamp());
    return result;
  }

  function createPageInventory(document, {
    now = () => performance.now(),
    yieldTurn = () => new Promise(resolve => setTimeout(resolve, 0)),
    detectorFactory
  } = {}) {
    const keys = new WeakMap();
    let latestElements = new Map();
    let keyCounter = 0;

    return Object.freeze({
      resolve(nodeKey) {
        const element = latestElements.get(nodeKey)?.deref();
        return element?.isConnected && element.ownerDocument === document ? element : null;
      },
      async collect({root = document.documentElement, signal} = {}) {
        const view = document.defaultView;
        if (!view || view.top !== view || root?.nodeType !== 1 || root.ownerDocument !== document) {
          throw new TypeError('An attached main-frame element is required.');
        }
        function ensureCurrent() {
          if (signal?.aborted || !root.isConnected || document.visibilityState === 'hidden') throw aborted();
        }
        ensureCurrent();
        const start = now();
        const observedViewport = dimensions(view);
        const nodes = [], boundaries = [], priority = [], regular = [], styles = [];
        const elements = root === document.documentElement ? new Map() : null;
        const reasons = new Set();
        const detectors = detectorFactory?.(view, reasons);
        let activeWorkMs = 0;
        let maxBatchMs = 0;
        let visitedElements = 0;
        let styledElements = 0;
        let candidateCount = 0;
        const walker = document.createTreeWalker(root, 1);
        let current = root;

        function keyFor(element) {
          if (!keys.has(element)) keys.set(element, 'n' + ++keyCounter);
          return keys.get(element);
        }
        function readElement() {
          if (!root.contains(current)) throw aborted();
          visitedElements++;
          try {
            const tag = inventoryTag(current);
            const nodeKey = keyFor(current);
            elements?.set(nodeKey, new WeakRef(current));
            const parentKey = current === root ? null : keys.get(current.parentElement) ?? null;
            nodes.push({nodeKey,parentKey,tag});
            if (tag === 'iframe') {
              boundaries.push({nodeKey,kind:'iframe',tag,reason:'IFRAME_NOT_INSPECTED'});
            } else {
              const shadow = current.shadowRoot;
              if (shadow || tag.includes('-')) {
                boundaries.push({nodeKey,kind:'shadow-root',tag,
                  reason:shadow ? 'SHADOW_ROOT_NOT_INSPECTED' : 'SHADOW_BOUNDARY_UNVERIFIED'});
              }
            }
            if (!EXCLUDED.has(tag)) {
              candidateCount++;
              const bucket = PRIORITY.has(tag) ? priority : regular;
              if (bucket.length < STYLE_LIMIT) bucket.push({node:current,nodeKey});
            }
          } catch {
            reasons.add('ELEMENT_READ_FAILED');
          }
          current = walker.nextNode();
        }

        function budget(instant) {
          if (activeWorkMs >= WORK_LIMIT_MS) reasons.add('ACTIVE_WORK_BUDGET');
          if (instant - start >= WALL_LIMIT_MS) reasons.add('WALL_TIME_BUDGET');
          return !reasons.has('ACTIVE_WORK_BUDGET') && !reasons.has('WALL_TIME_BUDGET');
        }
        async function batches(hasNext, step) {
          while (hasNext()) {
            ensureCurrent();
            const batchStart = now();
            if (!budget(batchStart)) break;
            let currentTime = batchStart;
            do {
              step();
              currentTime = now();
            } while (hasNext() && currentTime - batchStart < TARGET_BATCH_MS &&
              activeWorkMs + currentTime - batchStart < WORK_LIMIT_MS && currentTime - start < WALL_LIMIT_MS);
            const batchMs = currentTime - batchStart;
            activeWorkMs += batchMs;
            maxBatchMs = Math.max(maxBatchMs, batchMs);
            const canContinue = budget(currentTime);
            if (hasNext() && canContinue) await yieldTurn();
            else break;
          }
        }

        await batches(() => current !== null && visitedElements < ELEMENT_LIMIT, readElement);
        if (current !== null && visitedElements === ELEMENT_LIMIT) reasons.add('ELEMENT_LIMIT');
        if (boundaries.length) reasons.add('OUTSIDE_MAIN_DOM_COVERAGE');
        const selected = priority.concat(regular).slice(0, STYLE_LIMIT);
        if (candidateCount > selected.length) reasons.add('STYLE_LIMIT');
        if (detectors && selected.length) {
          let initialize = true;
          await batches(() => initialize, () => {
            initialize = false;
            try { detectors.initialize(document, selected.map(item => item.node)); }
            catch { reasons.add('ANIMATION_DISCOVERY_FAILED'); }
          });
        }
        let index = 0;
        await batches(() => index < selected.length, () => {
          const {node,nodeKey} = selected[index++];
          if (!node.isConnected || !root.contains(node)) { reasons.add('CANDIDATE_DETACHED'); return; }
          try {
            styledElements++;
            const style = measure(view, node, nodeKey, detectors, () => now() - start);
            if (style) styles.push(style);
            else reasons.add('STYLE_READ_FAILED');
          } catch { reasons.add('STYLE_READ_FAILED'); }
        });
        ensureCurrent();
        if (elements) latestElements = elements;
        const elapsedMs = now() - start;
        return {
          nodes, styles,
          coverage: {
            mainFrameOnly:true,status:reasons.size ? 'partial' : 'complete',
            visitedElements,styledElements,
            skippedCandidates:candidateCount-styles.length,
            boundaries,limitedReasons:[...reasons],observedViewport
          },
          timing:{elapsedMs,activeWorkMs,maxBatchMs}
        };
      }
    });
  }

  const DEBOUNCE_MS = 750;
  const INTERVAL_MS = 3000;
  const AUTO_LIMIT = 10;
  const TRIGGERS = new Set(['initial','mutation','resize','history','pageshow','resume','manual']);

  function createInventoryScheduler({
    execute, onResult = () => {}, onInvalidate = () => {}, onError = () => {},
    now = () => performance.now(), setTimer = (callback, delay) => setTimeout(callback, delay),
    clearTimer = handle => clearTimeout(handle)
  }) {
    let pending = null;
    let active = null;
    let timer = null;
    let lastStart = -Infinity;
    let autoStarted = 0;
    let revision = 0;
    let suspended = false;
    let disposed = false;

    function clearWakeup() {
      if (timer !== null) clearTimer(timer);
      timer = null;
    }

    function schedule() {
      clearWakeup();
      if (disposed || suspended || active || !pending) return;
      const due = Math.max(pending.due, lastStart + INTERVAL_MS);
      timer = setTimer(() => {
        timer = null;
        if (disposed || suspended || active || !pending) return;
        if (now() < Math.max(pending.due, lastStart + INTERVAL_MS)) { schedule(); return; }
        void start();
      }, Math.max(0,due-now()));
    }

    async function start() {
      const trigger = pending.trigger;
      pending = null;
      if (trigger !== 'manual' && autoStarted >= AUTO_LIMIT) return;
      const controller = new AbortController();
      active = controller;
      const epoch = revision;
      lastStart = now();
      if (trigger !== 'manual') autoStarted++;
      const current = () => !disposed && !suspended && revision === epoch && !controller.signal.aborted;
      try {
        const result = await execute({trigger,signal:controller.signal});
        if (current()) onResult(result,{trigger});
      } catch (error) {
        if (current()) onError(error,{trigger});
      } finally {
        active = null;
        schedule();
      }
    }

    function invalidate(reason) {
      revision++;
      active?.abort(reason);
    }

    function request(trigger) {
      if (!TRIGGERS.has(trigger)) throw new TypeError('Unknown inventory trigger.');
      if (disposed || suspended) return false;
      // An explicit manual rescan remains queued when background events coalesce.
      const preferred = pending?.trigger === 'manual' ? 'manual' : trigger;
      invalidate(trigger);
      onInvalidate(trigger);
      if (preferred !== 'manual' && autoStarted >= AUTO_LIMIT) {
        pending = null;
        clearWakeup();
        return false;
      }
      const delay = preferred === 'manual' || preferred === 'initial' ? 0 : DEBOUNCE_MS;
      pending = {trigger:preferred,due:now()+delay};
      schedule();
      return true;
    }

    return Object.freeze({
      request,
      suspend(reason = 'hidden') {
        if (disposed || suspended) return;
        suspended = true;
        invalidate(reason);
        pending = null;
        clearWakeup();
        onInvalidate('hidden');
      },
      resume(trigger = 'resume') {
        if (disposed || !suspended) return false;
        suspended = false;
        return request(trigger);
      },
      dispose(reason = 'disabled') {
        if (disposed) return;
        disposed = true;
        invalidate(reason);
        pending = null;
        clearWakeup();
      }
    });
  }

  function observePageInventory(document, options) {
    const view = document.defaultView;
    if (!view || view.top !== view) throw new TypeError('A main-frame document is required.');
    const scheduler = createInventoryScheduler(options);
    let stopped = false;
    let pageSuspended = false;

    const observer = new view.MutationObserver(() => scheduler.request('mutation'));
    function watch() {
      if (document.documentElement) observer.observe(document.documentElement,{
        subtree:true,childList:true,attributes:true,attributeFilter:['class','style','hidden']
      });
    }
    function visibility() {
      if (stopped || pageSuspended) return;
      if (document.visibilityState === 'hidden') {
        observer.disconnect();
        scheduler.suspend();
      } else {
        watch();
        scheduler.resume();
      }
    }
    function resize(event) { if (event.isTrusted) scheduler.request('resize'); }
    function history(event) { if (event.isTrusted) scheduler.request('history'); }
    function pagehide(event) {
      if (!event.isTrusted) return;
      if (!event.persisted) { dispose('pagehide'); return; }
      pageSuspended = true;
      observer.disconnect();
      scheduler.suspend('pagehide');
    }
    function pageshow(event) {
      if (!event.isTrusted || !event.persisted || stopped) return;
      if (!options.deferRestore) resumeAfterAuthorization();
    }
    function resumeAfterAuthorization() {
      if (stopped || !pageSuspended) return;
      pageSuspended = false;
      if (document.visibilityState !== 'hidden') {
        watch();
        scheduler.resume('pageshow');
      }
    }
    function dispose(reason) {
      if (stopped) return;
      stopped = true;
      scheduler.dispose(reason);
      observer.disconnect();
      document.removeEventListener('visibilitychange',visibility);
      view.removeEventListener('resize',resize);
      view.removeEventListener('popstate',history);
      view.removeEventListener('pagehide',pagehide);
      view.removeEventListener('pageshow',pageshow);
    }
    document.addEventListener('visibilitychange',visibility);
    view.addEventListener('resize',resize);
    view.addEventListener('popstate',history);
    view.addEventListener('pagehide',pagehide);
    view.addEventListener('pageshow',pageshow);
    if (document.visibilityState === 'hidden') scheduler.suspend();
    else {
      watch();
      scheduler.request('initial');
    }
    return Object.freeze({requestManual:()=>scheduler.request('manual'),resumeAfterAuthorization,dispose});
  }

  Object.defineProperty(globalThis, coreKey, {
    value: Object.freeze({createPageInventory, createInventoryScheduler, observePageInventory})
  });
})();
