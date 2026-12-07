import {classifyAuditSender} from './protocol.js';
import {hostPatternForOrigin, normalizeOrigin, registrationIdForOrigin} from './site-policy.js';

const BOOTSTRAP_FILE = 'audit/site-bootstrap.js';
export const INVENTORY_FILES = Object.freeze([
  'audit/inventory-core.js', 'audit/inventory-detectors.js', 'audit/inventory-collector.js'
]);
const BOOTSTRAP_FILES = [...INVENTORY_FILES, BOOTSTRAP_FILE];
const BOOTSTRAP_PORT = 'rl-audit-bootstrap-hello-v1';
const MAX_OPEN_TABS = 24;

function exactOrigin(url, origin) {
  try { return normalizeOrigin(url) === origin; }
  catch { return false; }
}

function sameRegistration(actual, expected) {
  return actual.id === expected.id && actual.matches?.length === 1 && actual.matches[0] === expected.matches[0] &&
    actual.js?.length === expected.js.length && expected.js.every((file, index) => actual.js[index] === file) &&
    !actual.css?.length &&
    !actual.excludeMatches?.length && actual.allFrames !== true && actual.matchOriginAsFallback !== true &&
    (actual.runAt ?? 'document_idle') === expected.runAt && (actual.world ?? 'ISOLATED') === expected.world &&
    actual.persistAcrossSessions !== false;
}

function unavailable() {
  throw Object.assign(new Error('Site registration is unavailable.'), {code: 'OPERATION_NOT_READY'});
}

export function createSiteRegistration({chromeApi, policies, sourceGuard, siteAuthority, lifecycle}) {
  const {scripting, permissions, tabs} = chromeApi;
  let queue = Promise.resolve();
  function serialized(action) {
    const result = queue.then(action);
    queue = result.catch(() => {});
    return result;
  }

  async function ensureRegistered(origin, id) {
    const pattern = hostPatternForOrigin(origin);
    if (await permissions.contains({origins: [pattern]}) !== true) return false;
    const expected = {
      id, matches: [pattern], js: BOOTSTRAP_FILES,
      allFrames: false, runAt: 'document_idle', world: 'ISOLATED', persistAcrossSessions: true
    };
    const entries = await scripting.getRegisteredContentScripts({ids: [id]});
    if (entries.length === 0) await scripting.registerContentScripts([expected]);
    else if (entries.length !== 1) unavailable();
    else if (!sameRegistration(entries[0], expected)) {
      const older = [
        [BOOTSTRAP_FILE],
        ['audit/inventory-core.js', 'audit/inventory-collector.js', BOOTSTRAP_FILE]
      ];
      if (!older.some(js => sameRegistration(entries[0], {...expected, js}))) unavailable();
      await scripting.updateContentScripts([expected]);
    }
    return true;
  }

  return Object.freeze({
    async enable(origin) {
      const id = await registrationIdForOrigin(origin);
      if (!await serialized(() => ensureRegistered(origin, id))) {
        throw Object.assign(new Error('Host permission is required.'), {code: 'PERMISSION_DENIED'});
      }
    },

    restore() {
      return serialized(async () => {
        const unique = new Map();
        for (const policy of await policies.list()) unique.set(policy.registrationId, policy.origin);
        const stale = [];
        for (const entry of await scripting.getRegisteredContentScripts()) {
          if (!/^rl-audit-[a-f0-9]{64}$/.test(entry.id)) continue;
          const origin = unique.get(entry.id);
          if (!origin || !await permissions.contains({origins: [hostPatternForOrigin(origin)]})) stale.push(entry.id);
        }
        if (stale.length) await scripting.unregisterContentScripts({ids: stale});
        for (const [id, origin] of unique) {
          // A restricted or stale host cannot prevent recovery of other sites.
          try { await ensureRegistered(origin, id); } catch {}
        }
      });
    },

    async removeUnused(origin) {
      const id = await registrationIdForOrigin(origin);
      return serialized(async () => {
        if ((await policies.list()).some(policy => policy.registrationId === id)) return;
        const entries = await scripting.getRegisteredContentScripts({ids: [id]});
        if (entries.some(entry => entry.id === id)) await scripting.unregisterContentScripts({ids: [id]});
      });
    },

    async injectOpen(origin) {
      if (!await siteAuthority.isAllowed(origin)) return;
      const candidates = (await tabs.query({url: [hostPatternForOrigin(origin)]}))
        .filter(tab => Number.isSafeInteger(tab.id) && tab.id >= 0 && !tab.incognito && !tab.discarded &&
          exactOrigin(tab.url, origin))
        .sort((a, b) => Number(Boolean(b.active)) - Number(Boolean(a.active)) || a.id - b.id)
        .slice(0, MAX_OPEN_TABS);
      await Promise.allSettled(candidates.map(async tab => {
        const binding = await sourceGuard.resolveSelection({tabId: tab.id});
        if (binding.expectedOrigin !== origin || !await siteAuthority.isAllowed(origin)) return;
        await scripting.executeScript({
          target: {tabId: binding.tabId, documentIds: [binding.documentId]},
          files: BOOTSTRAP_FILES, world: 'ISOLATED'
        });
      }));
    },

    async acceptBootstrap(port) {
      if (port.name !== BOOTSTRAP_PORT) return;
      let authorized = false;
      try {
        const source = classifyAuditSender(port.sender, chromeApi.runtime.id);
        if (source.ok && source.actor.kind === 'content') {
          const {tabId, windowId, documentId, origin} = source.actor;
          if (await siteAuthority.isAllowed(origin)) {
            await sourceGuard.assertBinding({tabId, windowId, documentId, expectedOrigin: origin});
            authorized = await lifecycle.track({tabId, windowId, documentId, origin});
          }
        }
      } catch {
        // A lost document, permission or policy is an authorization refusal.
      }
      try { port.postMessage({authorized}); } catch {}
      try { port.disconnect(); } catch {}
    }
  });
}
