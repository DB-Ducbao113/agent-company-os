import {validatePageAnalysis} from './page-analysis.js';
import {publicAuditJob} from './jobs.js';
import {observationRecordMetadata} from './observation-record.js';
import {assessmentMetadata} from './motion-review.js';
import {captureV2Links} from '../capture-v2.js';
import {comparisonRefs} from '../comparison-record.js';
import {reviewLinks} from '../review-record.js';
import {groupReferences} from '../group-record.js';

// Internal current-schema policy; see docs/sdd/contracts/source-guards-v1.md.
export const SOURCE_STORES = Object.freeze([
  'captures', 'analyses', 'resources', 'attachments', 'comparisons', 'reviews',
  'groups', 'observations', 'motionAssessments', 'jobs', 'uiDrafts'
]);
const CODES = new Set(['BAD_MESSAGE', 'CAPTURE_IN_USE', 'AUDIT_IN_USE', 'AUDIT_RECORD_INVALID',
  'AUDIT_UNSUPPORTED_SCHEMA', 'AUDIT_REF_MISSING', 'AUDIT_REF_CYCLE', 'SOURCE_GRAPH_UNAVAILABLE',
  'AUDIT_LIMIT_EXCEEDED', 'STORAGE_LIMIT', 'HASH_MISMATCH', 'JOB_INTERRUPTED', 'INTERNAL_ERROR']);
const encoder = new TextEncoder();
const nativeName = Object.getOwnPropertyDescriptor(DOMException.prototype, 'name').get;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const DIGEST = /^[0-9a-f]{64}$/;
const own = (value, key) => Object.hasOwn(value, key);
const plain = value => value !== null && typeof value === 'object' &&
  (Object.getPrototypeOf(value) === Object.prototype || Object.getPrototypeOf(value) === null);

export class SourceRetentionError extends Error {
  constructor(code = 'INTERNAL_ERROR') {
    const safe = CODES.has(code) ? code : 'INTERNAL_ERROR';
    super(safe); this.name = 'SourceRetentionError'; this.code = safe;
  }
}
const fail = code => { throw new SourceRetentionError(code); };
export function sourceError(error) {
  try {
    if (error instanceof SourceRetentionError) {
      const code = Object.getOwnPropertyDescriptor(error, 'code')?.value;
      if (CODES.has(code)) return new SourceRetentionError(code);
    }
  } catch {}
  let name;
  try { name = Reflect.apply(nativeName, error, []); } catch {}
  return new SourceRetentionError(name === 'QuotaExceededError' ? 'STORAGE_LIMIT' :
    name === 'AbortError' ? 'JOB_INTERRUPTED' : 'INTERNAL_ERROR');
}
export function sourceId(id, analysis = false) {
  if (typeof id !== 'string' || !id.length || encoder.encode(id).length > 1024 ||
      /[\u0000-\u001f\u007f]/.test(id) || (analysis && !UUID.test(id))) fail('BAD_MESSAGE');
  return id;
}
export function retentionKeep(keep) {
  if (!Number.isSafeInteger(keep) || keep < 0 || keep > 1000) fail('BAD_MESSAGE');
  return keep;
}

export const isResourceId = id => typeof id === 'string' && DIGEST.test(id);
export function isStorageTimestamp(value) {
  return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(value) &&
    Number.isFinite(Date.parse(value)) && new Date(value).toISOString() === value;
}

function readAttachment(record) {
  const keys = ['id', 'captureId', 'resourceId', 'kind', 'createdAt', 'scope'];
  if (Object.keys(record).length !== keys.length || keys.some(key => !own(record, key)) ||
      !UUID.test(record.id) || !isResourceId(record.resourceId) || record.kind !== 'mhtml' ||
      record.scope !== 'whole-page' || !isStorageTimestamp(record.createdAt)) fail('SOURCE_GRAPH_UNAVAILABLE');
  try { sourceId(record.captureId); } catch { fail('SOURCE_GRAPH_UNAVAILABLE'); }
  return record;
}

// No getters/toJSON run; snapshot and canonical string are produced together.
export function captureSnapshot(input) {
  let count = 0, bytes = 0;
  const active = new Set();
  const add = text => {
    bytes += encoder.encode(text).length;
    if (bytes > 40 * 1024 * 1024) fail('AUDIT_LIMIT_EXCEEDED');
    return text;
  };
  function visit(value, depth) {
    if (++count > 1000000 || depth > 64) fail('AUDIT_LIMIT_EXCEEDED');
    if (value === null || typeof value === 'boolean' || typeof value === 'number' || typeof value === 'string') {
      if (typeof value === 'number' && !Number.isFinite(value)) fail('BAD_MESSAGE');
      if (typeof value === 'string' && value.length > 40 * 1024 * 1024) fail('AUDIT_LIMIT_EXCEEDED');
      return {value, text: add(JSON.stringify(value))};
    }
    if (typeof value !== 'object' || (!Array.isArray(value) && !plain(value)) || active.has(value) ||
        Object.getOwnPropertySymbols(value).length) fail('BAD_MESSAGE');
    active.add(value);
    const descriptors = Object.getOwnPropertyDescriptors(value), keys = Object.keys(descriptors);
    let out, text;
    if (Array.isArray(value)) {
      if (Object.getPrototypeOf(value) !== Array.prototype || keys.length !== value.length + 1) fail('BAD_MESSAGE');
      out = []; const parts = []; add('[]' + ','.repeat(Math.max(0, value.length - 1)));
      for (let i = 0; i < value.length; i++) {
        const descriptor = descriptors[i];
        if (!descriptor || !own(descriptor, 'value') || !descriptor.enumerable) fail('BAD_MESSAGE');
        const entry = visit(descriptor.value, depth + 1); out.push(entry.value); parts.push(entry.text);
      }
      text = '[' + parts.join(',') + ']';
    } else {
      out = Object.create(null); const parts = []; add('{}' + ','.repeat(Math.max(0, keys.length - 1)));
      for (const key in value) if (!own(value, key)) fail('BAD_MESSAGE');
      for (const key of keys.sort()) {
        const descriptor = descriptors[key];
        if (['__proto__', 'constructor', 'prototype'].includes(key) || !own(descriptor, 'value') || !descriptor.enumerable) fail('BAD_MESSAGE');
        const prefix = add(JSON.stringify(key) + ':'), entry = visit(descriptor.value, depth + 1);
        out[key] = entry.value; parts.push(prefix + entry.text);
      }
      text = '{' + parts.join(',') + '}';
    }
    active.delete(value);
    return {value: out, text};
  }
  try { return visit(input, 0); }
  catch (error) {
    try { if (error instanceof SourceRetentionError) throw error; }
    catch (inspection) { throw sourceError(inspection); }
    fail('BAD_MESSAGE');
  }
}

export function sourceTransaction(db, action) {
  return new Promise((resolve, reject) => {
    let tx, result, failure = null;
    try { tx = db.transaction(SOURCE_STORES, 'readwrite'); }
    catch (error) { reject(sourceError(error)); return; }
    const stop = error => {
      if (!failure) failure = sourceError(error);
      try { tx.abort(); } catch {}
    };
    tx.oncomplete = () => resolve(result);
    tx.onabort = () => reject(failure || (tx.error ? sourceError(tx.error) : new SourceRetentionError('JOB_INTERRUPTED')));
    tx.onerror = () => { if (!failure && tx.error) failure = sourceError(tx.error); };
    const receive = (request, callback) => {
      request.onerror = () => { if (!failure) failure = sourceError(request.error); };
      request.onsuccess = () => {
        if (failure) return;
        try { callback(request.result); } catch (error) { stop(error); }
      };
    };
    try { action({tx, receive, stop, done: value => { result = value; }}); }
    catch (error) { stop(error); }
  });
}

function timestamp(value) {
  if (value === null || value === undefined) return -Infinity;
  if (typeof value !== 'string' || !Number.isFinite(Date.parse(value))) fail('AUDIT_RECORD_INVALID');
  return Date.parse(value);
}

// Only called inside the transaction; every continuation enqueues another native
// request. No promise/hash work can release the write lock before mutation.
export function scanSources(context, done) {
  const {tx, receive} = context, captures = new Map(), analyses = new Map();
  const attachments = [], comparisons = new Map(), groupRefs = [], reviews = new Map(),
    observations = new Map(), assessments = new Map(), resources = new Set();
  let remaining = SOURCE_STORES.length, count = 0, bytes = 0;
  function budget(value) {
    if (++count > 10000) fail('AUDIT_LIMIT_EXCEEDED');
    bytes += encoder.encode(JSON.stringify(value)).length;
    if (bytes > 64 * 1024 * 1024) fail('AUDIT_LIMIT_EXCEEDED');
  }
  function complete() {
    if (--remaining) return;
    const pinnedCaptures = new Set(), pinnedAnalyses = new Set(), pinnedResources = new Set();
    for(const capture of captures.values()) {
      for(const id of capture.resourceIds??[]) {
        if(!resources.has(id))fail('AUDIT_REF_MISSING');
        pinnedResources.add(id);
      }
      if(capture.derivedFromId) {
        const parent=captures.get(capture.derivedFromId);
        if(parent?.schemaVersion!==2)fail('AUDIT_REF_MISSING');
        pinnedCaptures.add(parent.id);
      }
    }
    function pinReference(ref) {
      const capture = captures.get(ref.captureId);
      if (!capture || (capture.schemaVersion === 2 && capture.contentHash !== ref.contentHash)) fail('AUDIT_REF_MISSING');
      pinnedCaptures.add(ref.captureId);
    }
    for (const refs of comparisons.values()) refs.forEach(pinReference);
    groupRefs.forEach(pinReference);
    for(const review of reviews.values()) {
      if(!comparisons.has(review.comparisonId)||
        (review.supersedesReportId&&reviews.get(review.supersedesReportId)?.comparisonId!==review.comparisonId))
        fail('AUDIT_REF_MISSING');
    }
    const seenCaptures=new Set();
    for(const capture of captures.values()) {
      const ancestry=new Set();
      let current=capture;
      while(current&&!seenCaptures.has(current.id)) {
        if(ancestry.has(current.id))fail('AUDIT_REF_CYCLE');
        ancestry.add(current.id);
        current=captures.get(current.derivedFromId);
      }
      for(const id of ancestry)seenCaptures.add(id);
    }
    for (const attachment of attachments) {
      if (!captures.has(attachment.captureId) || !resources.has(attachment.resourceId)) fail('AUDIT_REF_MISSING');
      pinnedCaptures.add(attachment.captureId);
      pinnedResources.add(attachment.resourceId);
    }
    for (const observation of observations.values()) {
      const analysis = analyses.get(observation.analysisRef.id);
      if (!analysis || analysis.contentHash !== observation.analysisRef.contentHash ||
          analysis.documentSessionId !== observation.documentSessionId) fail('AUDIT_REF_MISSING');
      pinnedAnalyses.add(analysis.id);
      for (const id of observation.resourceIds) {
        if (!resources.has(id)) fail('AUDIT_REF_MISSING');
        pinnedResources.add(id);
      }
    }
    for (const assessment of assessments.values()) {
      for (const ref of assessment.sessions) {
        if (observations.get(ref.id)?.contentHash !== ref.contentHash) fail('AUDIT_REF_MISSING');
      }
      if (assessment.supersedesId !== null && !assessments.has(assessment.supersedesId)) fail('AUDIT_REF_MISSING');
      if (assessment.acceptance && assessments.get(assessment.acceptance.id)?.contentHash !== assessment.acceptance.contentHash) {
        fail('AUDIT_REF_MISSING');
      }
    }
    for (const record of analyses.values()) {
      for (const id of record.captureIds) {
        if (!captures.has(id)) fail('AUDIT_REF_MISSING');
        pinnedCaptures.add(id);
      }
      if (record.derivedFromId !== null) {
        if (!analyses.has(record.derivedFromId)) fail('AUDIT_REF_MISSING');
        pinnedAnalyses.add(record.derivedFromId);
      }
    }
    const visited = new Set();
    for (const id of analyses.keys()) {
      const path = new Set(); let at = id;
      while (at !== null && !visited.has(at)) {
        if (path.has(at)) fail('AUDIT_REF_CYCLE');
        path.add(at); at = analyses.get(at).derivedFromId;
      }
      for (const entry of path) visited.add(entry);
    }
    done({captures, analyses, pinnedCaptures, pinnedAnalyses, pinnedResources});
  }
  for (const name of SOURCE_STORES) {
    const store = tx.objectStore(name);
    const request = name === 'resources' ? store.openKeyCursor() : store.openCursor();
    receive(request, function next(cursor) {
      if (!cursor) { complete(); return; }
      if (name === 'resources') {
        budget(cursor.primaryKey);
        resources.add(cursor.primaryKey);
      }
      else if (name === 'groups') {
        let refs;
        try { refs = groupReferences(cursor.value); } catch { fail('SOURCE_GRAPH_UNAVAILABLE'); }
        const {id, revision} = cursor.value;
        const key = cursor.primaryKey;
        if (!Array.isArray(key) || key.length !== 2 || key[0] !== id || key[1] !== revision)
          fail('SOURCE_GRAPH_UNAVAILABLE');
        budget(refs);
        groupRefs.push(...refs);
      }
      else {
        const record = cursor.value;
        if (name === 'uiDrafts') fail('SOURCE_GRAPH_UNAVAILABLE');
        if (!plain(record) || typeof record.id !== 'string' || record.id !== cursor.primaryKey) fail('AUDIT_RECORD_INVALID');
        try { sourceId(record.id, name === 'analyses'); } catch { fail('AUDIT_RECORD_INVALID'); }
        if (name === 'captures') {
          if (record.schemaVersion !== 1 && (record.schemaVersion !== 2||!isResourceId(record.contentHash))) {
            fail('AUDIT_UNSUPPORTED_SCHEMA');
          }
          if (record.schemaVersion === 1 && record.derivedFromId != null) fail('SOURCE_GRAPH_UNAVAILABLE');
          timestamp(record.createdAt);
          const capture={id:record.id,schemaVersion:record.schemaVersion,createdAt:record.createdAt??null};
          if(record.schemaVersion===2) {
            try {capture.resourceIds=[...captureV2Links(record).keys()];}
            catch {fail('AUDIT_RECORD_INVALID');}
            capture.derivedFromId=record.derivedFromId;
            capture.contentHash=record.contentHash;
          }
          budget(capture);
          captures.set(record.id,capture);
        } else if(name==='comparisons') {
          let refs;
          try {refs=comparisonRefs(record);} catch {fail('SOURCE_GRAPH_UNAVAILABLE');}
          comparisons.set(record.id,refs);
          budget(refs);
        } else if(name==='reviews') {
          let links;
          try {links=reviewLinks(record);} catch {fail('SOURCE_GRAPH_UNAVAILABLE');}
          reviews.set(record.id,links);
          budget(links);
        } else if (name === 'analyses') {
          if (record.schemaVersion !== 1) fail('AUDIT_UNSUPPORTED_SCHEMA');
          if (!validatePageAnalysis(record).ok) fail('AUDIT_RECORD_INVALID');
          if (record.observationRefs.length) fail('SOURCE_GRAPH_UNAVAILABLE');
          const node = {id: record.id, createdAt: record.createdAt, derivedFromId: record.derivedFromId,
            contentHash:record.contentHash, documentSessionId:record.documentSessionId,
            captureIds: record.captureRefs.map(ref => ref.captureId)};
          budget(node);
          analyses.set(record.id, node);
        } else if (name === 'observations') {
          let metadata;
          try { metadata = observationRecordMetadata(record); }
          catch { fail('SOURCE_GRAPH_UNAVAILABLE'); }
          const source = {contentHash:metadata.record.contentHash, analysisRef:metadata.record.analysisRef, documentSessionId:metadata.record.documentSessionId,
            resourceIds:metadata.record.checkpoints.map(item => item.resourceId).filter(Boolean)};
          budget(source);
          observations.set(record.id,source);
        } else if (name === 'motionAssessments') {
          let metadata;
          try { metadata = assessmentMetadata(record); }
          catch { fail('SOURCE_GRAPH_UNAVAILABLE'); }
          const source = {contentHash:record.contentHash,
            sessions:[metadata.record.referenceSessionRef,metadata.record.candidateSessionRef],
            supersedesId:metadata.record.supersedesId, acceptance:metadata.record.acceptance?.sourceAssessmentRef ?? null};
          budget(source);
          assessments.set(record.id,source);
        } else if (name === 'attachments') {
          const attachment = readAttachment(record);
          budget(attachment);
          attachments.push(attachment);
        } else if (name === 'jobs') {
          let job;
          try { job = publicAuditJob(record); } catch { fail('AUDIT_RECORD_INVALID'); }
          if (['queued', 'running'].includes(job.state)) fail('SOURCE_GRAPH_UNAVAILABLE');
          budget(job);
        }
      }
      cursor.continue();
    });
  }
}

export function pruneSources(context, graph, kind, keep, preserveId) {
  const records = kind === 'captures' ? graph.captures : graph.analyses;
  const pinned = kind === 'captures' ? graph.pinnedCaptures : graph.pinnedAnalyses;
  const eligible = [...records.values()].filter(record => !pinned.has(record.id));
  eligible.sort((a, b) => {
    const left = timestamp(a.createdAt), right = timestamp(b.createdAt);
    return (right > left ? 1 : right < left ? -1 : 0) || (a.id < b.id ? 1 : a.id > b.id ? -1 : 0);
  });
  if (preserveId && keep > 0) {
    const index = eligible.findIndex(record => record.id === preserveId);
    if (index >= keep) eligible.unshift(...eligible.splice(index, 1));
  }
  for (const record of eligible.slice(keep)) context.tx.objectStore(kind).delete(record.id);
  context.done({deleted: Math.max(0, eligible.length - keep)});
}
