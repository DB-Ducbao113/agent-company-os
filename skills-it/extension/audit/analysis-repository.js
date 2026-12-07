import {database} from '../db.js';
import {canonicalJSON, validatePageAnalysis, verifyPageAnalysis, AuditDataError} from './page-analysis.js';
import {normalizeLegacyCapture, LegacyCaptureError} from './legacy-capture.js';
import {verifyCaptureV2} from '../capture-v2.js';
import {pruneSources, scanSources, SOURCE_STORES, SourceRetentionError} from './source-retention.js';
import {observationRecordMetadata} from './observation-record.js';
import {assessmentMetadata} from './motion-review.js';

const MiB = 1024 * 1024;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const BAD_KEYS = new Set(['__proto__', 'prototype', 'constructor']);
const CODES = new Set([
  'BAD_MESSAGE', 'HASH_MISMATCH', 'AUDIT_RECORD_INVALID', 'AUDIT_UNSUPPORTED_SCHEMA',
  'AUDIT_REF_MISSING', 'AUDIT_REF_HASH_MISMATCH', 'AUDIT_REF_CHANGED', 'AUDIT_REF_CYCLE',
  'AUDIT_LIMIT_EXCEEDED', 'REQUEST_CONFLICT', 'JOB_INTERRUPTED', 'STORAGE_LIMIT', 'INTERNAL_ERROR'
]);
const encoder = new TextEncoder();
const abortedGetter = Object.getOwnPropertyDescriptor(AbortSignal.prototype, 'aborted').get;
const addListener = EventTarget.prototype.addEventListener;
const removeListener = EventTarget.prototype.removeEventListener;
const exceptionNameGetter = Object.getOwnPropertyDescriptor(DOMException.prototype, 'name').get;
const own = (value, key) => Object.hasOwn(value, key);
const plain = value => value !== null && typeof value === 'object' &&
  (Object.getPrototypeOf(value) === Object.prototype || Object.getPrototypeOf(value) === null);

export class AnalysisRepositoryError extends Error {
  constructor(code = 'INTERNAL_ERROR') {
    const safe = CODES.has(code) ? code : 'INTERNAL_ERROR';
    super(safe);
    this.name = 'AnalysisRepositoryError';
    this.code = safe;
  }
}
const fail = code => { throw new AnalysisRepositoryError(code); };
function dataCode(error, Type) {
  try {
    if (!(error instanceof Type)) return null;
    const descriptor = Object.getOwnPropertyDescriptor(error, 'code');
    return descriptor && own(descriptor, 'value') && typeof descriptor.value === 'string' ? descriptor.value : null;
  } catch { return null; }
}
function nativeName(error) {
  try { return Reflect.apply(exceptionNameGetter, error, []); }
  catch { return null; }
}
function mapped(error) {
  const sourceCode = dataCode(error, SourceRetentionError);
  const code = sourceCode === 'SOURCE_GRAPH_UNAVAILABLE'
    ? 'JOB_INTERRUPTED' : sourceCode ?? dataCode(error, AnalysisRepositoryError);
  if (CODES.has(code)) return new AnalysisRepositoryError(code);
  const name = nativeName(error);
  return new AnalysisRepositoryError(name === 'QuotaExceededError' ? 'STORAGE_LIMIT' :
    name === 'AbortError' ? 'JOB_INTERRUPTED' : 'INTERNAL_ERROR');
}
function frozen(value) {
  if (Array.isArray(value) || plain(value)) {
    for (const key of Object.keys(value)) frozen(value[key]);
    Object.freeze(value);
  }
  return value;
}
function fields(value, allowed, required = []) {
  if (!plain(value) || Object.getOwnPropertySymbols(value).length) fail('BAD_MESSAGE');
  const descriptors = Object.getOwnPropertyDescriptors(value);
  const keys = Object.keys(descriptors);
  if (keys.some(key => !allowed.includes(key)) || required.some(key => !own(descriptors, key))) fail('BAD_MESSAGE');
  for (const key in value) if (!own(value, key)) fail('BAD_MESSAGE');
  const result = Object.create(null);
  for (const key of keys) {
    const descriptor = descriptors[key];
    if (!own(descriptor, 'value') || !descriptor.enumerable) fail('BAD_MESSAGE');
    result[key] = descriptor.value;
  }
  return result;
}
function options(value) {
  const parsed = fields(value, ['signal']);
  if (!own(parsed, 'signal') || parsed.signal === undefined) return null;
  try { Reflect.apply(abortedGetter, parsed.signal, []); }
  catch { fail('BAD_MESSAGE'); }
  return parsed.signal;
}
function aborted(signal) { return signal !== null && Reflect.apply(abortedGetter, signal, []); }
function checkAbort(signal) { if (aborted(signal)) fail('JOB_INTERRUPTED'); }
function listen(signal, callback) {
  if (signal === null) return () => {};
  // Synthetic abort events do not grant cancellation authority or consume this listener.
  const listener = () => { if (aborted(signal)) callback(); };
  Reflect.apply(addListener, signal, ['abort', listener]);
  return () => Reflect.apply(removeListener, signal, ['abort', listener]);
}
function waitFor(promise, signal, onLate = () => {}) {
  return new Promise((resolve, reject) => {
    let settled = false, cleanup = () => {};
    const interrupt = () => {
      if (!settled) { settled = true; cleanup(); reject(new AnalysisRepositoryError('JOB_INTERRUPTED')); }
    };
    cleanup = listen(signal, interrupt);
    Promise.resolve(promise).then(value => {
      if (settled) { try { onLate(value); } catch {} return; }
      settled = true; cleanup(); resolve(value);
    }, error => {
      if (!settled) { settled = true; cleanup(); reject(error); }
    });
    if (aborted(signal)) interrupt();
  });
}
async function connected(signal, action) {
  checkAbort(signal);
  const db = await waitFor(database(), signal, late => late.close());
  try { checkAbort(signal); return await action(db); }
  finally { db.close(); }
}
function transaction(db, mode, signal, action, includeSourceGraph = false) {
  checkAbort(signal);
  return new Promise((resolve, reject) => {
    let tx, result, failure = null, settled = false, cleanup = () => {};
    const stop = error => {
      if (settled) return;
      if (failure === null) failure = mapped(error);
      try { tx.abort(); } catch {}
    };
    const stores = includeSourceGraph ? SOURCE_STORES : mode === 'readwrite'
      ? ['analyses', 'captures', 'observations', 'motionAssessments']
      : ['analyses', 'captures'];
    try { tx = db.transaction(stores, mode); }
    catch (error) { reject(mapped(error)); return; }
    const finish = (okay, value) => {
      if (settled) return;
      settled = true; cleanup();
      if (okay) resolve(value); else reject(value);
    };
    tx.oncomplete = () => finish(true, result);
    tx.onabort = () => finish(false, failure || (tx.error ? mapped(tx.error) : new AnalysisRepositoryError('JOB_INTERRUPTED')));
    tx.onerror = () => { if (failure === null && tx.error) failure = mapped(tx.error); };
    cleanup = listen(signal, () => stop(new AnalysisRepositoryError('JOB_INTERRUPTED')));
    const receive = (request, callback) => {
      request.onerror = () => { if (failure === null) failure = mapped(request.error); };
      request.onsuccess = () => {
        if (failure !== null) return;
        try { checkAbort(signal); callback(request.result); }
        catch (error) { stop(error); }
      };
      return request;
    };
    try {
      checkAbort(signal);
      action({
        tx, analyses: tx.objectStore('analyses'), captures: tx.objectStore('captures'), receive,
        done: value => { result = value; }, stop
      });
    } catch (error) { stop(error); }
  });
}

/* Raw legacy stamps have their own bounds; the PageAnalysis 1 MiB helper is not used here. */
function rawCanonical(input) {
  let values = 0, bytes = 0;
  const active = new Set();
  const add = count => { bytes += count; if (bytes > 40 * MiB) fail('AUDIT_LIMIT_EXCEEDED'); };
  const string = value => {
    if (value.length > 40 * MiB) fail('AUDIT_LIMIT_EXCEEDED');
    const encoded = JSON.stringify(value);
    add(encoder.encode(encoded).byteLength);
    return encoded;
  };
  function visit(value, depth) {
    if (++values > 1000000 || depth > 64) fail('AUDIT_LIMIT_EXCEEDED');
    if (value === null || typeof value === 'boolean') {
      const encoded = value === null ? 'null' : value ? 'true' : 'false'; add(encoded.length); return encoded;
    }
    if (typeof value === 'number') {
      if (!Number.isFinite(value)) fail('AUDIT_RECORD_INVALID');
      const encoded = JSON.stringify(value); add(encoded.length); return encoded;
    }
    if (typeof value === 'string') return string(value);
    if (typeof value !== 'object' || (!Array.isArray(value) && !plain(value)) || active.has(value) ||
        Object.getOwnPropertySymbols(value).length) fail('AUDIT_RECORD_INVALID');
    active.add(value);
    const descriptors = Object.getOwnPropertyDescriptors(value);
    const keys = Object.keys(descriptors);
    let encoded;
    if (Array.isArray(value)) {
      const length = descriptors.length;
      if (Object.getPrototypeOf(value) !== Array.prototype || !length || !own(length, 'value') ||
          !Number.isSafeInteger(length.value) || length.value < 0 || keys.length !== length.value + 1) fail('AUDIT_RECORD_INVALID');
      if (length.value > 1000000 - values) fail('AUDIT_LIMIT_EXCEEDED');
      add(2 + Math.max(0, length.value - 1));
      const parts = [];
      for (let index = 0; index < length.value; index++) {
        const descriptor = descriptors[String(index)];
        if (!descriptor || !own(descriptor, 'value') || !descriptor.enumerable) fail('AUDIT_RECORD_INVALID');
        parts.push(visit(descriptor.value, depth + 1));
      }
      encoded = '[' + parts.join(',') + ']';
    } else {
      for (const key in value) if (!own(value, key)) fail('AUDIT_RECORD_INVALID');
      if (keys.length > 1000000 - values) fail('AUDIT_LIMIT_EXCEEDED');
      add(2 + Math.max(0, keys.length - 1));
      const parts = [];
      for (const key of keys.sort()) {
        const descriptor = descriptors[key];
        if (BAD_KEYS.has(key) || !own(descriptor, 'value') || !descriptor.enumerable) fail('AUDIT_RECORD_INVALID');
        const encodedKey = string(key); add(1);
        parts.push(encodedKey + ':' + visit(descriptor.value, depth + 1));
      }
      encoded = '{' + parts.join(',') + '}';
    }
    active.delete(value);
    return encoded;
  }
  return visit(input, 0);
}
function analysisCanonical(input, inputRecord = false) {
  try { return canonicalJSON(input); }
  catch (error) {
    const code = dataCode(error, AuditDataError);
    fail(code === 'LIMIT_EXCEEDED' ? 'AUDIT_LIMIT_EXCEEDED' : inputRecord ? 'BAD_MESSAGE' : 'AUDIT_RECORD_INVALID');
  }
}
function version(record) {
  if (record.schemaVersion !== 1) {
    fail(Number.isSafeInteger(record.schemaVersion) && record.schemaVersion > 1 ?
      'AUDIT_UNSUPPORTED_SCHEMA' : 'AUDIT_RECORD_INVALID');
  }
}
function shape(record, role) {
  if (role !== 'input') {
    if (!plain(record)) fail('AUDIT_RECORD_INVALID');
    version(record);
    if (typeof record.id === 'string' && UUID.test(record.id) && typeof record.derivedFromId === 'string' &&
        UUID.test(record.derivedFromId) && record.id.toLowerCase() === record.derivedFromId.toLowerCase()) fail('AUDIT_REF_CYCLE');
  }
  const result = validatePageAnalysis(record);
  if (!result.ok) {
    const limited = result.errors.some(error => error.code === 'LIMIT_EXCEEDED');
    fail(limited ? 'AUDIT_LIMIT_EXCEEDED' : role === 'input' ? 'BAD_MESSAGE' : 'AUDIT_RECORD_INVALID');
  }
}
async function verified(record, role, signal) {
  checkAbort(signal);
  const result = await waitFor(verifyPageAnalysis(record), signal);
  if (!result.ok) {
    if (result.errors.some(error => error.code === 'HASH_MISMATCH')) {
      fail(role === 'input' ? 'HASH_MISMATCH' : role === 'ancestor' ? 'AUDIT_REF_HASH_MISMATCH' : 'AUDIT_RECORD_INVALID');
    }
    if (result.errors.some(error => error.code === 'LIMIT_EXCEEDED')) fail('AUDIT_LIMIT_EXCEEDED');
    // Shape was checked synchronously; unexpected verification failures are platform failures.
    fail('INTERNAL_ERROR');
  }
}
function workBudget(initial = 0) {
  let bytes = initial;
  if (bytes > 64 * MiB) fail('AUDIT_LIMIT_EXCEEDED');
  return stamp => { bytes += encoder.encode(stamp).byteLength; if (bytes > 64 * MiB) fail('AUDIT_LIMIT_EXCEEDED'); };
}
function analysisEntry(raw, id, role, consume) {
  const stamp = analysisCanonical(raw);
  consume(stamp);
  const record = JSON.parse(stamp);
  shape(record, role);
  if (record.id !== id) fail('AUDIT_RECORD_INVALID');
  return {store: 'analyses', id, role, record, stamp};
}
function captureEntry(raw, id, expectedHash, consume) {
  const stamp = rawCanonical(raw);
  consume(stamp);
  const record = JSON.parse(stamp);
  if (!plain(record)) fail('AUDIT_RECORD_INVALID');
  if(record.schemaVersion!==2||!record.privateReplay)version(record);
  if (record.id !== id) fail('AUDIT_RECORD_INVALID');
  return {store: 'captures', id, record, stamp, expectedHash};
}
function preflight(db, candidate, candidateStamp, id, signal) {
  const consume = workBudget(candidateStamp === null ? 0 : encoder.encode(candidateStamp).byteLength);
  const state = {root: null, missing: false, conflict: false, entries: []};
  const nodes = new Set(['analyses:' + id]);
  const path = new Set([id]);
  const captures = new Map();
  const mark = key => {
    if (nodes.has(key)) return;
    if (nodes.size >= 1024) fail('AUDIT_LIMIT_EXCEEDED');
    nodes.add(key);
  };
  return transaction(db, 'readonly', signal, ({analyses, captures: captureStore, receive, done}) => {
    const edges = (record, depth) => {
      for (const ref of record.captureRefs) {
        if (captures.has(ref.captureId)) {
          if (captures.get(ref.captureId) !== ref.contentHash) fail('AUDIT_REF_HASH_MISMATCH');
          continue;
        }
        captures.set(ref.captureId, ref.contentHash);
        mark('captures:' + ref.captureId);
        receive(captureStore.get(ref.captureId), raw => {
          if (raw === undefined) fail('AUDIT_REF_MISSING');
          state.entries.push(captureEntry(raw, ref.captureId, ref.contentHash, consume));
        });
      }
      const parent = record.derivedFromId;
      if (parent === null) return;
      if (path.has(parent)) fail('AUDIT_REF_CYCLE');
      if (depth >= 256) fail('AUDIT_LIMIT_EXCEEDED');
      path.add(parent); mark('analyses:' + parent);
      receive(analyses.get(parent), raw => {
        if (raw === undefined) fail('AUDIT_REF_MISSING');
        const entry = analysisEntry(raw, parent, 'ancestor', consume);
        state.entries.push(entry); edges(entry.record, depth + 1);
      });
    };
    receive(analyses.get(id), raw => {
      if (raw === undefined) {
        if (candidate === null) { state.missing = true; return; }
        edges(candidate, 1); return;
      }
      const entry = analysisEntry(raw, id, 'root', consume);
      state.root = entry; state.entries.push(entry);
      if (candidate !== null && entry.stamp !== candidateStamp) { state.conflict = true; return; }
      edges(entry.record, 1);
    });
    done(state);
  });
}
async function verifySources(state, signal) {
  for (const entry of state.entries) {
    checkAbort(signal);
    if (entry.store === 'analyses') { await verified(entry.record, entry.role, signal); continue; }
    let view;
    try {
      const capture=entry.record;
      view=await waitFor(capture.schemaVersion===2?verifyCaptureV2(capture):normalizeLegacyCapture(capture),signal);
    }
    catch (error) {
      const repositoryCode = dataCode(error, AnalysisRepositoryError);
      if (repositoryCode) throw error;
      if(entry.record.schemaVersion===2)fail('AUDIT_RECORD_INVALID');
      const code = dataCode(error, LegacyCaptureError);
      fail(code === 'LEGACY_LIMIT_EXCEEDED' ? 'AUDIT_LIMIT_EXCEEDED' :
        code === 'LEGACY_UNSUPPORTED_SCHEMA' ? 'AUDIT_UNSUPPORTED_SCHEMA' :
        code === 'LEGACY_INVALID_RECORD' || code === 'LEGACY_INTEGRITY_ERROR' ? 'AUDIT_RECORD_INVALID' : 'INTERNAL_ERROR');
    }
    if (view.contentHash !== entry.expectedHash) fail('AUDIT_REF_HASH_MISMATCH');
  }
}
export function checkMetadataQuota(tx, analyses, receive, candidateBytes, done) {
  let remaining = 3, bytes = candidateBytes;
  const complete = () => { if (--remaining === 0) done(); };
  const countBytes = amount => {
    bytes += amount;
    if (bytes > 64 * MiB) fail('STORAGE_LIMIT');
  };
  receive(tx.objectStore('motionAssessments').openCursor(), function assessment(cursor) {
    if (!cursor) { complete(); return; }
    let metadata;
    try { metadata = assessmentMetadata(cursor.value); }
    catch { fail('AUDIT_UNSUPPORTED_SCHEMA'); }
    countBytes(metadata.byteLength);
    cursor.continue();
  });
  receive(tx.objectStore('observations').openCursor(), function observation(cursor) {
    if (!cursor) { complete(); return; }
    let metadata;
    try { metadata = observationRecordMetadata(cursor.value); }
    catch { fail('AUDIT_UNSUPPORTED_SCHEMA'); }
    countBytes(metadata.byteLength);
    cursor.continue();
  });
  receive(analyses.openCursor(), function next(cursor) {
    if (!cursor) { complete(); return; }
    countBytes(encoder.encode(analysisCanonical(cursor.value)).byteLength);
    cursor.continue();
  });
}

function finalFence(db, state, candidate, candidateStamp, signal, historyLimit = null) {
  const consume = workBudget(candidateStamp === null ? 0 : encoder.encode(candidateStamp).byteLength);
  return transaction(db, candidate === null ? 'readonly' : 'readwrite', signal, ({tx, analyses, captures, receive, done}) => {
    let pending = state.entries.length + (candidate !== null && state.root === null ? 1 : 0);
    let occupied = state.root !== null;
    const complete = () => {
      if (--pending !== 0) return;
      checkAbort(signal);
      if (candidate === null) { done(state.root.record); return; }
      if (occupied) { done({outcome: 'replayed', record: candidate}); return; }
      const commit = () => checkMetadataQuota(tx, analyses, receive, encoder.encode(candidateStamp).byteLength, () => {
        checkAbort(signal);
        receive(analyses.add(candidate), () => done({outcome: 'created', record: candidate}));
      });
      if (historyLimit === null) { commit(); return; }
      receive(analyses.count(), count => {
        if (count < historyLimit) { commit(); return; }
        scanSources({tx, receive}, graph => {
          graph.analyses.set(candidate.id, {id:candidate.id, createdAt:candidate.createdAt});
          if (candidate.derivedFromId !== null) graph.pinnedAnalyses.add(candidate.derivedFromId);
          pruneSources({tx, done:commit}, graph, 'analyses', historyLimit, candidate.id);
        });
      });
    };
    if (candidate !== null && state.root === null) {
      receive(analyses.get(candidate.id), raw => {
        if (raw !== undefined) {
          let stamp;
          try { stamp = analysisCanonical(raw); }
          catch { fail('REQUEST_CONFLICT'); }
          if (stamp !== candidateStamp) fail('REQUEST_CONFLICT');
          try { consume(stamp); } catch { fail('AUDIT_REF_CHANGED'); }
          occupied = true;
        }
        complete();
      });
    }
    for (const entry of state.entries) {
      receive((entry.store === 'analyses' ? analyses : captures).get(entry.id), raw => {
        let stamp;
        try {
          if (raw === undefined) fail('AUDIT_REF_CHANGED');
          stamp = entry.store === 'analyses' ? analysisCanonical(raw) : rawCanonical(raw);
          consume(stamp);
        } catch { fail('AUDIT_REF_CHANGED'); }
        if (stamp !== entry.stamp) fail('AUDIT_REF_CHANGED');
        complete();
      });
    }
  }, historyLimit !== null);
}

function validDate(value) {
  return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(value) &&
    Number.isFinite(Date.parse(value)) && new Date(value).toISOString() === value;
}
function encodeCursor(after) {
  const text = '{"after":{"createdAt":' + JSON.stringify(after.createdAt) + ',"id":' + JSON.stringify(after.id) +
    '},"kind":"analysis","order":"createdAt-desc-id-desc","v":1}';
  const binary = Array.from(encoder.encode(text), byte => String.fromCharCode(byte)).join('');
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
function decodeCursor(cursor) {
  if (typeof cursor !== 'string' || cursor.length === 0 || cursor.length > 1024 || !/^[A-Za-z0-9_-]+$/.test(cursor)) fail('BAD_MESSAGE');
  try {
    const binary = atob(cursor.replace(/-/g, '+').replace(/_/g, '/'));
    const text = new TextDecoder('utf-8', {fatal: true}).decode(Uint8Array.from(binary, character => character.charCodeAt(0)));
    const parsed = fields(JSON.parse(text), ['after', 'kind', 'order', 'v'], ['after', 'kind', 'order', 'v']);
    const after = fields(parsed.after, ['createdAt', 'id'], ['createdAt', 'id']);
    if (parsed.v !== 1 || parsed.kind !== 'analysis' || parsed.order !== 'createdAt-desc-id-desc' ||
        !validDate(after.createdAt) || typeof after.id !== 'string' || !UUID.test(after.id) || encodeCursor(after) !== cursor) fail('BAD_MESSAGE');
    return after;
  } catch { fail('BAD_MESSAGE'); }
}
function queryOptions(query) {
  const parsed = fields(query, ['cursor', 'limit']);
  const limit = own(parsed, 'limit') ? parsed.limit : 20;
  if (!Number.isInteger(limit) || limit < 1 || limit > 100) fail('BAD_MESSAGE');
  const after = !own(parsed, 'cursor') || parsed.cursor === null ? null : decodeCursor(parsed.cursor);
  return {limit, after};
}
function pageRead(db, query, signal, final = false) {
  const consume = workBudget();
  const state = {rows: [], storeCount: null, indexCount: null};
  return transaction(db, 'readonly', signal, ({analyses, receive, done}) => {
    const index = analyses.index('createdAt');
    receive(analyses.count(), count => { state.storeCount = count; });
    receive(index.count(), count => { state.indexCount = count; });
    const range = query.after === null ? null : IDBKeyRange.upperBound(query.after.createdAt);
    const request = index.openKeyCursor(range, 'prev');
    receive(request, cursor => {
      if (cursor === null) return;
      if (typeof cursor.key !== 'string' || !validDate(cursor.key) || typeof cursor.primaryKey !== 'string' || !UUID.test(cursor.primaryKey)) {
        fail(final ? 'AUDIT_REF_CHANGED' : 'AUDIT_RECORD_INVALID');
      }
      if (query.after !== null && cursor.key === query.after.createdAt && cursor.primaryKey >= query.after.id) {
        if (cursor.primaryKey > query.after.id) cursor.continuePrimaryKey(query.after.createdAt, query.after.id);
        else cursor.continue();
        return;
      }
      const position = state.rows.length;
      const item = {key: cursor.key, id: cursor.primaryKey, entry: null};
      state.rows.push(item);
      receive(analyses.get(cursor.primaryKey), raw => {
        if (final) {
          try {
            if (raw === undefined) fail('AUDIT_REF_CHANGED');
            const stamp = analysisCanonical(raw); consume(stamp);
            item.entry = {stamp};
          } catch { fail('AUDIT_REF_CHANGED'); }
        } else {
          const entry = analysisEntry(raw, item.id, 'root', consume);
          if (typeof item.key !== 'string' || entry.record.createdAt !== item.key) fail('AUDIT_RECORD_INVALID');
          item.entry = entry;
        }
      });
      if (position + 1 < query.limit + 1) cursor.continue();
    });
    done(state);
  });
}
function samePage(first, last) {
  return first.storeCount === last.storeCount && first.indexCount === last.indexCount &&
    first.rows.length === last.rows.length && first.rows.every((row, index) => {
      const other = last.rows[index];
      return row.key === other.key && row.id === other.id && row.entry.stamp === other.entry.stamp;
    });
}
function summary(record) {
  return {
    kind: 'analysis', schemaVersion: 1, id: record.id, contentHash: record.contentHash, createdAt: record.createdAt,
    derivedFromId: record.derivedFromId, scope: {...record.scope}, coverageStatus: record.coverage.status,
    counts: {regions: record.regions.length, evidence: record.evidence.length, findings: record.findings.length,
      recommendations: record.recommendations.length},
    detectorVersion: record.detectorVersion, ruleVersion: record.ruleVersion, referenceStatus: 'not-checked'
  };
}

async function save(record, operationOptions, historyLimit) {
  try {
    const signal = options(operationOptions);
    checkAbort(signal);
    const stamp = analysisCanonical(record, true);
    const candidate = JSON.parse(stamp);
    shape(candidate, 'input');
    await verified(candidate, 'input', signal);
    const state = await connected(signal, db => preflight(db, candidate, stamp, candidate.id, signal));
    if (state.conflict) {
      await verified(state.root.record, 'root', signal);
      fail('REQUEST_CONFLICT');
    }
    await verifySources(state, signal);
    const result = await connected(signal, db => finalFence(db, state, candidate, stamp, signal, historyLimit));
    return frozen(result);
  } catch (error) { throw mapped(error); }
}
export function savePageAnalysis(record, operationOptions = {}) {
  return save(record, operationOptions, null);
}
export function saveUserPageAnalysis(record, operationOptions = {}) {
  return save(record, operationOptions, 10);
}
export async function getPageAnalysis(id, operationOptions = {}) {
  try {
    const signal = options(operationOptions);
    if (typeof id !== 'string' || !UUID.test(id)) fail('BAD_MESSAGE');
    checkAbort(signal);
    const state = await connected(signal, db => preflight(db, null, null, id, signal));
    if (state.missing) return null;
    await verifySources(state, signal);
    return frozen(await connected(signal, db => finalFence(db, state, null, null, signal)));
  } catch (error) { throw mapped(error); }
}
export async function listPageAnalyses(query = {}, operationOptions = {}) {
  try {
    const signal = options(operationOptions);
    const parsed = queryOptions(query);
    checkAbort(signal);
    const first = await connected(signal, db => pageRead(db, parsed, signal));
    if (first.storeCount !== first.indexCount) fail('AUDIT_RECORD_INVALID');
    for (const row of first.rows) await verified(row.entry.record, 'root', signal);
    const items = first.rows.slice(0, parsed.limit).map(row => summary(row.entry.record));
    const result = {items, cursor: first.rows.length > parsed.limit ? encodeCursor(items[items.length - 1]) : null};
    if (encoder.encode(JSON.stringify(result)).byteLength > 256 * 1024) fail('AUDIT_LIMIT_EXCEEDED');
    const last = await connected(signal, db => pageRead(db, parsed, signal, true));
    if (!samePage(first, last)) fail('AUDIT_REF_CHANGED');
    return frozen(result);
  } catch (error) { throw mapped(error); }
}
