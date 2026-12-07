import {normalizeOrigin} from './site-policy.js';

const KEY = 'rlSiteBootstrapDocuments:v1';
const STOP = 'RL_SITE_BOOTSTRAP_STOP_V1';

function matches(url, origin) {
  try { return normalizeOrigin(url) === origin; }
  catch { return false; }
}

function validRecord(record) {
  return record && Number.isSafeInteger(record.tabId) && record.tabId >= 0 &&
    Number.isSafeInteger(record.windowId) && record.windowId >= 0 &&
    typeof record.documentId === 'string' && /^[\x20-\x7e]{1,128}$/.test(record.documentId) &&
    typeof record.origin === 'string' && matches(record.origin, record.origin);
}

export function createSiteLifecycle({chromeApi, siteAuthority}) {
  const {tabs, storage} = chromeApi;
  let queue = Promise.resolve();
  function run(action) {
    const task = queue.then(action);
    queue = task.catch(() => {});
    return task;
  }
  async function read() {
    const { [KEY]: value } = await storage.session.get(KEY);
    if (value === undefined) return [];
    if (!Array.isArray(value) || !value.every(validRecord)) throw new Error('Invalid site lifecycle state.');
    return value;
  }
  function write(records) {
    return records.length ? storage.session.set({[KEY]: records}) : storage.session.remove(KEY);
  }
  async function stop(record) {
    try {
      const reply = await tabs.sendMessage(record.tabId, {type: STOP, origin: record.origin}, {
        documentId: record.documentId
      });
      return reply?.stopped === true;
    } catch { return false; }
  }
  async function removeWhere(predicate, teardown) {
    const records = await read();
    const remaining = [];
    for (const record of records) {
      if (!await predicate(record) || (teardown && !await stop(record))) remaining.push(record);
    }
    if (remaining.length !== records.length) await write(remaining);
  }

  return Object.freeze({
    track({tabId, windowId, documentId, origin}) {
      return run(async () => {
        const record = {tabId, windowId, documentId, origin};
        if (!validRecord(record) || !await siteAuthority.isAllowed(origin)) return false;
        const records = await read();
        if (records.some(current => current.tabId === tabId && current.windowId === windowId &&
          current.documentId === documentId && current.origin === origin)) return true;
        await write([...records.filter(current => current.tabId !== tabId), record]);
        return true;
      });
    },
    stopOrigin(origin) {
      return run(() => removeWhere(record => record.origin === origin, true));
    },
    forget(tabId) {
      return run(() => removeWhere(record => record.tabId === tabId, false));
    },
    navigation(tabId, change) {
      return run(() => removeWhere(record => record.tabId === tabId &&
        (change.status === 'loading' || (typeof change.url === 'string' && !matches(change.url, record.origin))), false));
    },
    reconcile() {
      return run(async () => {
        const records = await read();
        const remaining = [];
        for (const record of records) {
          let tab;
          try { tab = await tabs.get(record.tabId); } catch { continue; }
          let allowed = false;
          try { allowed = await siteAuthority.isAllowed(record.origin); } catch {}
          if (allowed && tab.windowId === record.windowId && matches(tab.url, record.origin)) {
            remaining.push(record);
          } else if (!await stop(record)) {
            // A document can be cached or temporarily unreachable. Recheck
            // its authorization on pageshow and retain the retry pointer.
            remaining.push(record);
          }
        }
        if (remaining.length !== records.length) await write(remaining);
      });
    }
  });
}
