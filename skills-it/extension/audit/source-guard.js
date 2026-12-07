/**
 * Minimal Chrome source-identity adapter. It never grants permission or collects
 * DOM/style/media data. BrowserDocumentId is opaque and compared byte-for-byte.
 */
import {auditFailure} from './protocol.js';
import {normalizeOrigin} from './site-policy.js';

function reject(code) {
  const safe = auditFailure(null, code).error;
  const error = new Error(safe.message);
  error.name = 'AuditSourceError';
  error.code = safe.code;
  error.retryable = safe.retryable;
  error.details = safe.details;
  throw error;
}

function checkAbort(signal) {
  if (signal?.aborted) reject('JOB_INTERRUPTED');
}

function integer(value) {
  return Number.isSafeInteger(value) && value >= 0;
}

function browserDocumentId(value) {
  return typeof value === 'string' && value.length > 0 && value.length <= 128 &&
    !/[^\x20-\x7e]/.test(value);
}

function dataObject(value, allowed, required = []) {
  try {
    if (!value || typeof value !== 'object' || Array.isArray(value)) reject('BAD_MESSAGE');
    const proto = Object.getPrototypeOf(value);
    if (proto !== Object.prototype && proto !== null) reject('BAD_MESSAGE');
    const descriptors = Object.getOwnPropertyDescriptors(value);
    const keys = Reflect.ownKeys(descriptors);
    if (keys.some(key => typeof key !== 'string' || !allowed.includes(key) ||
        !Object.hasOwn(descriptors[key], 'value')) ||
        required.some(key => !Object.hasOwn(descriptors, key))) reject('BAD_MESSAGE');
    return Object.fromEntries(keys.map(key => [key, descriptors[key].value]));
  } catch {
    reject('BAD_MESSAGE');
  }
}

function originFromURL(value, errorCode) {
  try {
    return normalizeOrigin(value);
  } catch {
    reject(errorCode);
  }
}

function tabSnapshot(value, permissionCode) {
  // Browser results are inspected only at the fields used for source identity.
  if (!value || !integer(value.id) || !integer(value.windowId)) reject('STALE_DOCUMENT');
  if (typeof value.url !== 'string') reject(permissionCode);
  return {
    tabId: value.id,
    windowId: value.windowId,
    expectedOrigin: originFromURL(value.url, permissionCode),
  };
}

function assertTab(actual, expected) {
  if (actual.tabId !== expected.tabId || actual.windowId !== expected.windowId ||
      actual.expectedOrigin !== expected.expectedOrigin) reject('STALE_DOCUMENT');
}

function probeSnapshot(results, expected) {
  if (!Array.isArray(results) || results.length !== 1) reject('STALE_DOCUMENT');
  const result = results[0];
  if (!result || result.frameId !== 0 || !browserDocumentId(result.documentId) ||
      typeof result.result !== 'string') reject('STALE_DOCUMENT');
  if (originFromURL(result.result, 'STALE_DOCUMENT') !== expected.expectedOrigin) reject('STALE_DOCUMENT');
  return result.documentId;
}

// This exact function is serialized by Chrome into the extension's isolated world.
function probeLocationHref() {
  return location.href;
}

/** chromeApi is injected; import/construction do not read global Chrome or call it. */
export function createChromeSourceGuard({chromeApi} = {}) {
  async function chromeAwait(operation, errorCode, signal) {
    checkAbort(signal);
    let result;
    try {
      result = await operation();
    } catch {
      checkAbort(signal);
      reject(errorCode);
    }
    checkAbort(signal);
    return result;
  }

  async function readTab(tabId, permissionCode, signal) {
    const tab = await chromeAwait(() => chromeApi.tabs.get(tabId), 'STALE_DOCUMENT', signal);
    checkAbort(signal);
    return tabSnapshot(tab, permissionCode);
  }

  function mainProbe(tabId, signal, errorCode) {
    return chromeAwait(() => chromeApi.scripting.executeScript({
      target: {tabId, frameIds: [0]},
      world: 'ISOLATED',
      func: probeLocationHref,
    }), errorCode, signal);
  }

  async function resolveSelection(selection = {}, signal) {
    checkAbort(signal);
    const input = dataObject(selection, ['tabId']);
    if (Object.hasOwn(input, 'tabId') && !integer(input.tabId)) reject('BAD_MESSAGE');
    let before;
    if (Object.hasOwn(input, 'tabId')) {
      before = await readTab(input.tabId, 'PERMISSION_DENIED', signal);
      checkAbort(signal);
      if (before.tabId !== input.tabId) reject('STALE_DOCUMENT');
    } else {
      const tabs = await chromeAwait(
        () => chromeApi.tabs.query({active: true, currentWindow: true}),
        'STALE_DOCUMENT', signal,
      );
      checkAbort(signal);
      if (!Array.isArray(tabs) || tabs.length !== 1) reject('STALE_DOCUMENT');
      before = tabSnapshot(tabs[0], 'PERMISSION_DENIED');
    }
    const results = await mainProbe(before.tabId, signal, 'PERMISSION_DENIED');
    checkAbort(signal);
    const documentId = probeSnapshot(results, before);
    const after = await readTab(before.tabId, 'PERMISSION_DENIED', signal);
    checkAbort(signal);
    assertTab(after, before);
    checkAbort(signal);
    return Object.freeze({...before, documentId});
  }

  async function assertBinding(binding, signal) {
    checkAbort(signal);
    const expected = dataObject(
      binding,
      ['tabId', 'windowId', 'documentId', 'expectedOrigin'],
      ['tabId', 'windowId', 'documentId', 'expectedOrigin'],
    );
    if (!integer(expected.tabId) || !integer(expected.windowId) ||
        !browserDocumentId(expected.documentId) ||
        typeof expected.expectedOrigin !== 'string' ||
        originFromURL(expected.expectedOrigin, 'BAD_MESSAGE') !== expected.expectedOrigin) reject('BAD_MESSAGE');
    const before = await readTab(expected.tabId, 'PERMISSION_REVOKED', signal);
    checkAbort(signal);
    assertTab(before, expected);
    let results;
    let probeFailed = false;
    checkAbort(signal);
    try {
      results = await chromeApi.scripting.executeScript({
        target: {tabId: expected.tabId, documentIds: [expected.documentId]},
        world: 'ISOLATED',
        func: probeLocationHref,
      });
    } catch {
      probeFailed = true;
    }
    checkAbort(signal);
    if (probeFailed) {
      // A main-frame fallback classifies failures; it never validates the old ID.
      let fallback;
      try {
        fallback = await mainProbe(expected.tabId, signal, 'PERMISSION_REVOKED');
      } catch {
        checkAbort(signal);
        // A tab may have closed or moved while both probes failed. Recheck
        // identity before reporting permission loss; never expose Chrome errors.
        const currentTab = await readTab(expected.tabId, 'PERMISSION_REVOKED', signal);
        checkAbort(signal);
        assertTab(currentTab, expected);
        reject('PERMISSION_REVOKED');
      }
      checkAbort(signal);
      const currentDocumentId = probeSnapshot(fallback, expected);
      const currentTab = await readTab(expected.tabId, 'PERMISSION_REVOKED', signal);
      checkAbort(signal);
      assertTab(currentTab, expected);
      if (currentDocumentId !== expected.documentId) reject('STALE_DOCUMENT');
      reject('INTERNAL_ERROR');
    }
    const actualDocumentId = probeSnapshot(results, expected);
    if (actualDocumentId !== expected.documentId) reject('STALE_DOCUMENT');
    const after = await readTab(expected.tabId, 'PERMISSION_REVOKED', signal);
    checkAbort(signal);
    assertTab(after, expected);
    checkAbort(signal);
  }

  return Object.freeze({resolveSelection, assertBinding});
}
