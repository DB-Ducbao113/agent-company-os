// Injected into the verified source document in response to a Studio action.
(() => {
  const key = Symbol.for('rebuild-lens.observation-content.v1');
  if (Object.hasOwn(globalThis, key)) return;
  let active;

  function control(message, sender, reply) {
    if (!active || sender.id !== chrome.runtime.id || message?.jobId !== active.jobId ||
        Object.keys(message).length !== 3) return;
    if (message.type === 'RL_OBSERVATION_PROBE_V1') {
      reply(active.sampler.probe(message.nodeKey));
      return;
    }
    if (message.type !== 'RL_OBSERVATION_CONTROL_V1' || !['pause','resume','stop','cancel'].includes(message.action)) return;
    void active.sampler[message.action]();
    reply({ack:true});
  }

  function start(input) {
    if (active) return active.jobId === input.jobId;
    if (window.top !== window || location.origin !== input.expectedOrigin) return false;
    const inventory = globalThis[Symbol.for('rebuild-lens.inventory-collector.v1')];
    const sample = globalThis[Symbol.for('rebuild-lens.motion-sampler.v1')];
    if (!inventory || !sample) return false;
    const targets = input.targets.map(nodeKey => ({nodeKey,node:inventory.resolveNode(nodeKey),
      allowVideo:input.videoTargets?.includes(nodeKey) === true}));
    if (targets.some(target => !target.node)) return false;
    const identity = {jobId:input.jobId,token:input.token};
    async function send(type, payload) {
      const result = await chrome.runtime.sendMessage({
        protocolVersion:1,requestId:inventory.requestId(),type,payload:{...identity,...payload}
      });
      if (!result?.ok) throw new Error('Observation message rejected.');
      return result.data;
    }
    const sampler = sample(document, {
      targets, durationMs:input.durationMs,
      onChunk: payload => send('OBSERVATION_CHUNK', payload)
    });
    active = {jobId:input.jobId,sampler};
    chrome.runtime.onMessage.addListener(control);
    void sampler.finished.then(({status,elapsedMs,limitations}) =>
      send('OBSERVATION_FINISH',{status,elapsedMs,limitations})).catch(() => {
      // The worker reconciles the acknowledged journal if the source goes away.
    }).finally(() => {
      active = null;
      chrome.runtime.onMessage.removeListener(control);
    });
    return true;
  }

  Object.defineProperty(globalThis,key,{value:Object.freeze({start})});
})();
