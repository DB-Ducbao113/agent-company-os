(() => {
  const key = '__RL_AUDIT_BOOTSTRAP_V1__';
  const owner = Symbol.for('rebuild-lens.site-bootstrap-owner.v1');
  if (window !== window.top || !['http:', 'https:'].includes(location.protocol) ||
      Object.hasOwn(globalThis, key) || Object.hasOwn(globalThis, owner)) return;
  Object.defineProperty(globalThis, owner, {value: true, configurable: true});

  const mark = phase => Object.defineProperty(globalThis, key, {
    value: Object.freeze({phase}), configurable: true
  });
  let port = null;
  let collector = null;
  const scanner = globalThis[Symbol.for('rebuild-lens.inventory-collector.v1')];

  function closeHandshake() {
    if (!port) return;
    const connection = port;
    port = null;
    connection.onMessage.removeListener(receive);
    connection.onDisconnect.removeListener(disconnected);
    try { connection.disconnect(); } catch {}
  }
  function teardown(reason) {
    closeHandshake();
    collector?.dispose(reason);
    chrome.runtime.onMessage.removeListener(control);
    window.removeEventListener('pagehide', pageHidden);
    window.removeEventListener('pageshow', pageRestored);
    delete globalThis[key];
    delete globalThis[owner];
  }
  function control(message, sender, reply) {
    if (sender.id !== chrome.runtime.id || message?.type !== 'RL_SITE_BOOTSTRAP_STOP_V1' ||
        message.origin !== location.origin || Object.keys(message).length !== 2) return;
    scanner?.stopManual();
    teardown();
    reply({stopped: true});
  }
  function pageHidden(event) {
    if (!event.isTrusted) return;
    if (!event.persisted) { teardown('pagehide'); return; }
    closeHandshake();
    delete globalThis[key];
    window.addEventListener('pageshow', pageRestored, {once: true});
  }
  function pageRestored(event) {
    if (event.isTrusted && event.persisted) start();
  }
  function receive(message) {
    if (message?.authorized !== true) { teardown(); return; }
    mark('authorized');
    closeHandshake();
    if (collector) collector.resumeAfterAuthorization();
    else collector = scanner?.observe(document);
  }
  function disconnected() {
    void chrome.runtime.lastError;
    teardown();
  }
  function start() {
    if (Object.hasOwn(globalThis, key)) return;
    mark('pending');
    try {
      port = chrome.runtime.connect({name: 'rl-audit-bootstrap-hello-v1'});
      port.onDisconnect.addListener(disconnected);
      port.onMessage.addListener(receive);
    } catch { teardown(); }
  }
  chrome.runtime.onMessage.addListener(control);
  window.addEventListener('pagehide', pageHidden);
  start();
})();
