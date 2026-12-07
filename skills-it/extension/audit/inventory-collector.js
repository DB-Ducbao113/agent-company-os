// Loaded after inventory-core.js and before site-bootstrap.js in the isolated world.
(() => {
  const key = Symbol.for('rebuild-lens.inventory-collector.v1');
  if (Object.hasOwn(globalThis, key)) return;

  const core = globalThis[Symbol.for('rebuild-lens.inventory-core.v1')];
  const detectors = globalThis[Symbol.for('rebuild-lens.inventory-detectors.v1')];
  const ABORT_REASON = {
    mutation: 'DOM_CHANGED', resize: 'VIEWPORT_CHANGED', history: 'DOM_CHANGED',
    hidden: 'HIDDEN', pagehide: 'PAGEHIDE', pageshow: 'PAGEHIDE', resume: 'HIDDEN',
    initial: 'PAGEHIDE', disabled: 'DISABLED'
  };
  let inventory;
  let manual;
  let lastManualId;

  function uuid() {
    // getRandomValues is also available on HTTP pages without a secure context.
    const bytes = crypto.getRandomValues(new Uint8Array(16));
    bytes[6] = (bytes[6] & 15) | 64;
    bytes[8] = (bytes[8] & 63) | 128;
    const hex = Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('');
    return [hex.slice(0, 8), hex.slice(8, 12), hex.slice(12, 16), hex.slice(16, 20), hex.slice(20)].join('-');
  }

  function scanPlan(signal) {
    signal.throwIfAborted();
    return new Promise(resolve => {
      const port = chrome.runtime.connect({name: 'rl-audit-scan-plan-v1'});
      function finish(plan) {
        signal.removeEventListener('abort', cancelled);
        port.onMessage.removeListener(received);
        port.onDisconnect.removeListener(disconnected);
        try { port.disconnect(); } catch {}
        resolve(plan);
      }
      function received(message) { finish(message?.plan ?? null); }
      function disconnected() { void chrome.runtime.lastError; finish(null); }
      function cancelled() { finish(null); }
      port.onMessage.addListener(received);
      port.onDisconnect.addListener(disconnected);
      signal.addEventListener('abort', cancelled, {once: true});
    });
  }

  function wait(ms, signal) {
    signal.throwIfAborted();
    return new Promise((resolve, reject) => {
      function cancel() { clearTimeout(timer); reject(signal.reason); }
      const timer = setTimeout(() => {
        signal.removeEventListener('abort', cancel);
        resolve();
      }, ms);
      signal.addEventListener('abort', cancel, {once: true});
    });
  }

  async function send(type, payload) {
    return chrome.runtime.sendMessage({protocolVersion: 1, requestId: uuid(), type, payload});
  }

  function draft(document, binding, result, startedAt) {
    const {defaultView: view} = document;
    const url = new URL(view.location.href);
    url.username = url.password = url.search = url.hash = '';
    return {
      schemaVersion: 1, documentSessionId: binding.documentSessionId, derivedFromId: null, url: url.href,
      environment: {
        browserFamily: null, browserMajor: null, osFamily: null, rendererSessionId: null, zoomFactor: null,
        colorScheme: view.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light',
        reducedMotion: view.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'reduce' : 'no-preference',
        locale: null
      },
      scope: binding.scope,
      collection: {
        generation: binding.generation, trigger: binding.trigger,
        startedAt, endedAt: new Date().toISOString(), ...result.timing
      },
      coverage: result.coverage, ...detectors.findingsFromInventory(result), recommendations: [],
      observationRefs: [], captureRefs: [], detectorVersion: 'detectors-v1', ruleVersion: 'none'
    };
  }

  function observe(document) {
    return core.observePageInventory(document, {
      deferRestore: true,
      async execute({trigger, signal}) {
        const plan = await scanPlan(signal);
        if (!plan) return;
        if (plan.waitMs > 0) await wait(plan.waitMs, signal);
        signal.throwIfAborted();
        const admitted = await send('ANALYSIS_HELLO', {
          documentSessionId: plan.documentSessionId, generation: plan.generation, trigger
        });
        if (admitted?.ok && admitted.data.status === 'running') {
          await collectAndCommit(document, admitted.data, signal);
        }
      }
    });
  }

  async function collectAndCommit(document, binding, signal) {
    const job = {jobId: binding.jobId, token: binding.token};
    let reason = 'COLLECTOR_ERROR';
    try {
      signal.throwIfAborted();
      inventory ??= core.createPageInventory(document, {detectorFactory: detectors.detectorsForScan});
      const root = binding.scope.mode === 'selected-region'
        ? inventory.resolve(binding.scope.regionNodeKey) : document.documentElement;
      if (root) {
        const startedAt = new Date().toISOString();
        const result = await inventory.collect({root, signal});
        signal.throwIfAborted();
        const analysisDraft = draft(document, binding, result, startedAt);
        const completed = await send('COMPLETE_ANALYSIS', {...job, analysisDraft});
        if (completed?.ok) return;
      } else {
        reason = 'TARGET_DETACHED';
      }
    } catch (error) {
      if (error?.name === 'AbortError' && document.hidden) reason = 'HIDDEN';
    }
    await send('ABORT_ANALYSIS', {...job, reason: ABORT_REASON[signal.reason] ?? reason}).catch(() => {});
  }

  function acceptManual(document, grant) {
    if (grant.jobId === lastManualId) return true;
    const deadline = Date.parse(grant.expiresAt);
    if (manual || document.hidden || !Number.isFinite(deadline) || deadline <= Date.now()) return false;
    const controller = new AbortController();
    manual = controller;
    lastManualId = grant.jobId;
    const lostVisibility = event => {
      if (event.isTrusted && document.hidden) controller.abort('hidden');
    };
    const lostPage = event => {
      if (event.isTrusted) controller.abort('pagehide');
    };
    document.addEventListener('visibilitychange', lostVisibility);
    document.defaultView.addEventListener('pagehide', lostPage);
    let mutations;
    async function run() {
      try {
        const result = await send('ANALYSIS_HELLO', {
          documentSessionId: grant.documentSessionId ?? uuid(),
          generation: grant.generation, trigger: 'manual', manualGrant: grant.grant
        });
        if (result?.ok && result.data.status === 'running') {
          if (!controller.signal.aborted) {
            mutations = new MutationObserver(() => controller.abort('mutation'));
            mutations.observe(document.documentElement, {
              subtree: true, childList: true, attributes: true, attributeFilter: ['class','style','hidden']
            });
          }
          await collectAndCommit(document, result.data, controller.signal);
        }
      } finally {
        mutations?.disconnect();
        document.removeEventListener('visibilitychange', lostVisibility);
        document.defaultView.removeEventListener('pagehide', lostPage);
        manual = null;
      }
    }
    void run().catch(() => {});
    return true;
  }

  function stopManual(reason = 'disabled') { manual?.abort(reason); }
  Object.defineProperty(globalThis, key, {value: Object.freeze({
    observe, acceptManual, stopManual, resolveNode:nodeKey => inventory?.resolve(nodeKey) ?? null, requestId:uuid
  })});
})();
