import {database} from '../db.js';
import {canonicalJSON, canonicalObservationJSON} from './page-analysis.js';
import {checkMetadataQuota, getPageAnalysis} from './analysis-repository.js';
import {assembleObservation, observationHash, observationRecordMetadata} from './observation-record.js';
import {addCheckpointPng, readResource} from './resource-repository.js';
import {assessmentMetadata} from './motion-review.js';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const HASH = /^[0-9a-f]{64}$/;
const NODE = /^[A-Za-z0-9_-]{1,96}$/;
const STOP_STATES = ['completed','cancelled','interrupted','failed'];
const CHUNK_BYTES = 256 * 1024 - 2048;
const TOTAL_BYTES = 8 * 1024 * 1024;
const encoder = new TextEncoder();
const HEADER_PREFIX = 'rl-observation-job:';
const headerId = jobId => HEADER_PREFIX + jobId;
const chunkPrefix = jobId => 'rl-observation-chunk:' + jobId + ':';
const chunkId = (jobId, sequence) => chunkPrefix(jobId) + String(sequence).padStart(10, '0');
const chunkRange = jobId => IDBKeyRange.bound(chunkPrefix(jobId), chunkPrefix(jobId) + '\uffff');

function fault(code) {
  throw Object.assign(new Error(code), {code});
}

function closed(value, keys) {
  if (!value || typeof value !== 'object' || Array.isArray(value) || Object.keys(value).length !== keys.length ||
      keys.some(key => !Object.hasOwn(value, key))) fault('BAD_MESSAGE');
}

function identifier(value, pattern) {
  if (typeof value !== 'string' || !pattern.test(value)) fault('BAD_MESSAGE');
}

function int(value, minimum) {
  if (!Number.isSafeInteger(value) || value < minimum) fault('BAD_MESSAGE');
}

function snapshot(input) {
  try { return JSON.parse(canonicalJSON(input)); }
  catch { fault('BAD_MESSAGE'); }
}

async function digest(encoded) {
  const hash = await crypto.subtle.digest('SHA-256', encoded);
  return Array.from(new Uint8Array(hash), byte => byte.toString(16).padStart(2,'0')).join('');
}

function admission(input) {
  const value = snapshot(input);
  const request = Object.hasOwn(value,'requestId');
  closed(value, ['jobId','token','analysisRef','binding','targets','durationMs',
    ...(request ? ['requestId','requestHash'] : [])]);
  if (request) {
    identifier(value.requestId, UUID);
    identifier(value.requestHash, HASH);
  }
  identifier(value.jobId, UUID);
  identifier(value.token, UUID);
  closed(value.analysisRef, ['id','contentHash']);
  identifier(value.analysisRef.id, UUID);
  identifier(value.analysisRef.contentHash, HASH);
  const binding = value.binding;
  closed(binding, ['documentId','documentSessionId','tabId','windowId','expectedOrigin']);
  identifier(binding.documentSessionId, UUID);
  identifier(binding.documentId, /^[\x20-\x7e]{1,128}$/);
  int(binding.tabId, 0);
  int(binding.windowId, 0);
  try {
    const origin = new URL(binding.expectedOrigin);
    if (!['https:','http:'].includes(origin.protocol) || origin.origin !== binding.expectedOrigin) fault('BAD_MESSAGE');
  } catch { fault('BAD_MESSAGE'); }
  int(value.durationMs, 1);
  if (value.durationMs > 60000 || !Array.isArray(value.targets) || !value.targets.length ||
      value.targets.length > 50 || new Set(value.targets).size !== value.targets.length) fault('BAD_MESSAGE');
  for (const target of value.targets) identifier(target, NODE);
  return value;
}

function actor(value) {
  closed(value, ['jobId','token','documentId']);
  identifier(value.jobId, UUID);
  identifier(value.token, UUID);
  identifier(value.documentId, /^[\x20-\x7e]{1,128}$/);
  return value;
}

function timestamp(value, durationMs) {
  if (!Number.isFinite(value) || value < 0 || value > durationMs) fault('BAD_MESSAGE');
}

function styleValue(value) {
  if (typeof value === 'string') {
    if (value.length > 256 || /\burl\s*\(|(?:https?|data|blob):/i.test(value)) fault('BAD_MESSAGE');
  } else {
    closed(value, ['kind','reason']);
    if (!(value.kind === 'redacted' && value.reason === 'URL_REDACTED' ||
          value.kind === 'unavailable' && value.reason === 'STYLE_VALUE_LIMIT')) fault('BAD_MESSAGE');
  }
}

function validateChunk(row, chunk) {
  const {durationMs, targets} = row.admission;
  const lastTimes = Object.assign(Object.create(null), row.lastTimes);
  const lastVideoTimes = Object.assign(Object.create(null),row.lastVideoTimes);
  let lastEvent = row.lastEvent;
  let lastGapEnd = row.lastGapEnd;
  for (const sample of chunk.samples) {
    closed(sample, ['nodeKey','tMs','properties']);
    if (!targets.includes(sample.nodeKey)) fault('BAD_MESSAGE');
    timestamp(sample.tMs, durationMs);
    if (sample.tMs < row.lastGapEnd) fault('BAD_MESSAGE');
    if (Object.hasOwn(lastTimes, sample.nodeKey) && sample.tMs - lastTimes[sample.nodeKey] < 100) fault('BAD_MESSAGE');
    lastTimes[sample.nodeKey] = sample.tMs;
    const props = sample.properties;
    const hasVideo = props && Object.hasOwn(props,'videoFrame');
    closed(props, ['rect','opacity','transform','transformOrigin','filter','clipPath',...(hasVideo ? ['videoFrame'] : [])]);
    closed(props.rect, ['x','y','width','height']);
    if (!Object.values(props.rect).every(Number.isFinite) || props.rect.width < 0 || props.rect.height < 0 ||
        (props.opacity !== null && (!Number.isFinite(props.opacity) || props.opacity < 0 || props.opacity > 1))) {
      fault('BAD_MESSAGE');
    }
    for (const name of ['transform','transformOrigin','filter','clipPath']) styleValue(props[name]);
    if (hasVideo) {
      if (!row.videoTargets?.includes(sample.nodeKey)) fault('BAD_MESSAGE');
      const frame = props.videoFrame;
      const hasSource = Object.hasOwn(frame ?? {},'sourceRevision');
      closed(frame,['width','height','mediaTime','observedAtMs',...(hasSource ? ['sourceRevision'] : [])]);
      if (hasSource) int(frame.sourceRevision,0);
      int(frame.width,1);
      int(frame.height,1);
      timestamp(frame.observedAtMs,sample.tMs);
      if (frame.observedAtMs < row.lastGapEnd || !Number.isFinite(frame.mediaTime) || frame.mediaTime < 0 ||
          frame.observedAtMs - (lastVideoTimes[sample.nodeKey] ?? -Infinity) < 1000 ||
          (!Object.hasOwn(lastVideoTimes,sample.nodeKey) && Object.keys(lastVideoTimes).length >= 4)) fault('BAD_MESSAGE');
      lastVideoTimes[sample.nodeKey] = frame.observedAtMs;
    }
  }
  for (const event of chunk.events) {
    const scroll = event?.type === 'scroll';
    const video = event?.type === 'video';
    const details = video ? ['signal','sourceRevision','intrinsicWidth','intrinsicHeight','mediaTime'] :
      scroll ? ['scrollX','scrollY'] : [];
    closed(event, ['nodeKey','tMs','type',...details]);
    timestamp(event.tMs, durationMs);
    if (event.tMs < lastEvent) fault('BAD_MESSAGE');
    if (video) {
      if (!row.videoTargets?.includes(event.nodeKey) ||
          !['source-change','snapshot','loadstart','emptied','loadedmetadata','resize','playing','pause',
            'waiting','ended','error'].includes(event.signal) ||
          (event.mediaTime !== null && (!Number.isFinite(event.mediaTime) || event.mediaTime < 0)))
        fault('BAD_MESSAGE');
      int(event.sourceRevision,0);
      int(event.intrinsicWidth,0);
      int(event.intrinsicHeight,0);
    } else if (scroll
      ? event.nodeKey !== null || !Number.isFinite(event.scrollX) || !Number.isFinite(event.scrollY)
      : !['pointerenter','pointerleave','click'].includes(event.type) || !targets.includes(event.nodeKey))
      fault('BAD_MESSAGE');
    lastEvent = event.tMs;
  }
  for (const gap of chunk.gaps) {
    closed(gap, ['startMs','endMs','reason']);
    timestamp(gap.startMs, durationMs);
    timestamp(gap.endMs, durationMs);
    if (gap.startMs < lastGapEnd || gap.endMs <= gap.startMs ||
        !['DOCUMENT_HIDDEN','USER_PAUSED','SAMPLE_DELAYED'].includes(gap.reason)) fault('BAD_MESSAGE');
    lastGapEnd = gap.endMs;
  }
  return {lastTimes,lastVideoTimes,lastEvent,lastGapEnd};
}

async function transact(stores, mode, action) {
  const db = await database();
  try {
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(stores, mode);
      let failure, result;
      const abort = error => {
        failure = error;
        try { tx.abort(); } catch {}
      };
      const receive = (request, read) => {
        request.onsuccess = () => {
          if (failure) return;
          try { read(request.result); } catch (error) { abort(error); }
        };
      };
      tx.oncomplete = () => resolve(result);
      tx.onabort = () => reject(failure ?? Object.assign(new Error('Journal write interrupted.'), {
        code: tx.error?.name === 'QuotaExceededError' ? 'STORAGE_LIMIT' : 'JOB_INTERRUPTED'
      }));
      try { action(tx, receive, value => { result = value; }); } catch (error) { abort(error); }
    });
  } finally { db.close(); }
}

function authorized(row, binding) {
  if (!row) fault('JOB_NOT_FOUND');
  if (row.admission.token !== binding.token || row.admission.binding.documentId !== binding.documentId) {
    fault('UNAUTHORIZED_SENDER');
  }
  return row;
}

export async function beginObservation(input) {
  const value = admission(input);
  const source = await getPageAnalysis(value.analysisRef.id);
  if (!source || source.contentHash !== value.analysisRef.contentHash ||
      source.documentSessionId !== value.binding.documentSessionId || source.url === null ||
      new URL(source.url).origin !== value.binding.expectedOrigin) fault('STALE_DOCUMENT');
  const sourceStamp = canonicalJSON(source);
  const allowed = new Set(source.regions.flatMap(region => region.nodeKeys));
  if (value.targets.some(target => !allowed.has(target))) fault('BAD_MESSAGE');
  const knownVideos = new Set(source.evidence.filter(fact=>fact.property==='videoMetadata' && fact.api==='HTMLVideoElement')
    .map(fact=>fact.nodeKey));
  const videoTargets = value.targets.filter(target=>knownVideos.has(target)).slice(0,4);
  const id = headerId(value.jobId);
  return transact(['analyses','uiDrafts'], 'readwrite', (tx, receive, done) => {
    const drafts = tx.objectStore('uiDrafts');
    receive(drafts.get(id), prior => {
      if (prior) {
        if (canonicalJSON(prior.admission) !== canonicalJSON(value)) fault('REQUEST_CONFLICT');
        done({jobId:value.jobId, nextSequence:prior.nextSequence,videoTargets:prior.videoTargets ?? []});
        return;
      }
      receive(tx.objectStore('analyses').get(source.id), live => {
        if (!live || canonicalJSON(live) !== sourceStamp) fault('STALE_DOCUMENT');
        const now = Date.now();
        drafts.add({id, admission:value, state:'recording', startedAt:new Date(now).toISOString(),
          expiresAt:now + value.durationMs + 5000, nextSequence:0, bytes:0, eventCount:0,
          lastTimes:{}, videoTargets, lastVideoTimes:{}, lastEvent:0, lastGapEnd:0,
          checkpoints:[], checkpointBytes:0, final:null});
        done({jobId:value.jobId, nextSequence:0,videoTargets});
      });
    });
  });
}

export async function appendObservationChunk(bindingInput, sequence, chunkInput) {
  const binding = actor(snapshot(bindingInput));
  int(sequence, 0);
  if (sequence > 9999999999) fault('BAD_MESSAGE');
  let canonical;
  try { canonical = canonicalJSON(chunkInput); } catch { fault('BAD_MESSAGE'); }
  const encoded = encoder.encode(canonical);
  if (encoded.byteLength > CHUNK_BYTES) fault('STORAGE_LIMIT');
  const chunk = JSON.parse(canonical);
  closed(chunk, ['samples','events','gaps']);
  if (Object.values(chunk).some(value => !Array.isArray(value)) ||
      !chunk.samples.length && !chunk.events.length && !chunk.gaps.length) fault('BAD_MESSAGE');
  const hash = await digest(encoded);
  const id = chunkId(binding.jobId, sequence);
  return transact(['uiDrafts'], 'readwrite', (tx, receive, done) => {
    const store = tx.objectStore('uiDrafts');
    receive(store.get(headerId(binding.jobId)), raw => {
      const row = authorized(raw, binding);
      if (sequence < row.nextSequence) {
        receive(store.get(id), previous => {
          if (previous?.hash !== hash) fault('REQUEST_CONFLICT');
          done({sequence, replayed:true});
        });
        return;
      }
      if (row.state !== 'recording' || Date.now() > row.expiresAt) fault('JOB_INTERRUPTED');
      if (sequence !== row.nextSequence) fault('OBSERVATION_SEQUENCE_GAP');
      const byteCount = row.bytes + encoded.byteLength;
      const eventCount = row.eventCount + chunk.events.length;
      if (byteCount + (row.checkpointBytes ?? 0) > TOTAL_BYTES || eventCount > 2000) fault('STORAGE_LIMIT');
      const counters = validateChunk(row, chunk);
      store.add({id, sequence, hash, chunk});
      store.put({...row, ...counters, nextSequence:sequence + 1, bytes:byteCount, eventCount});
      done({sequence, replayed:false});
    });
  });
}

export function sealObservation(bindingInput, status, elapsedMs, inputLimitations = []) {
  const binding = actor(snapshot(bindingInput));
  if (!STOP_STATES.includes(status)) fault('BAD_MESSAGE');
  const limitations = snapshot(inputLimitations);
  if (!Array.isArray(limitations) || limitations.length > 32 ||
      new Set(limitations).size !== limitations.length ||
      limitations.some(code => typeof code !== 'string' || !/^[A-Z][A-Z0-9_]{0,63}$/.test(code))) fault('BAD_MESSAGE');
  return transact(['uiDrafts'], 'readwrite', (tx, receive, done) => {
    const drafts = tx.objectStore('uiDrafts');
    receive(drafts.get(headerId(binding.jobId)), raw => {
      const row = authorized(raw, binding);
      if (row.state === 'sealed') { done(row.final); return; }
      const lastCheckpoint = (row.checkpoints ?? []).reduce((max,item) =>
        Math.max(max,item.requestedAtMs,item.sampleAtMs ?? 0,item.screenshotAtMs ?? 0),0);
      const last = Math.max(row.lastEvent, row.lastGapEnd, ...Object.values(row.lastTimes));
      const end = elapsedMs === null && status === 'interrupted' ? Math.max(last,lastCheckpoint) : elapsedMs;
      timestamp(end, row.admission.durationMs);
      if (end < last) fault('BAD_MESSAGE');
      const final = {status,elapsedMs:Math.max(end,lastCheckpoint),endedAt:new Date().toISOString(),
        chunks:row.nextSequence,limitations};
      drafts.put({...row,state:'sealed',final});
      done(final);
    });
  });
}

export function appendObservationCheckpoint(bindingInput, input, resource = null) {
  const binding = actor(snapshot(bindingInput));
  const checkpoint = snapshot(input);
  identifier(checkpoint.id, UUID);
  return transact(['uiDrafts','resources'], 'readwrite', (tx, receive, done) => {
    const drafts = tx.objectStore('uiDrafts');
    receive(drafts.get(headerId(binding.jobId)), raw => {
      const row = authorized(raw,binding);
      const history = row.checkpoints ?? [];
      const prior = history.find(item => item.id === checkpoint.id);
      if (prior) {
        if (prior.label !== checkpoint.label || prior.conditions.imageRequested !== checkpoint.conditions.imageRequested) {
          fault('REQUEST_CONFLICT');
        }
        done(prior);
        return;
      }
      if (row.state !== 'recording') fault('JOB_INTERRUPTED');
      timestamp(checkpoint.requestedAtMs,row.admission.durationMs);
      if (checkpoint.sampleAtMs !== null) timestamp(checkpoint.sampleAtMs,row.admission.durationMs);
      if (checkpoint.screenshotAtMs !== null) timestamp(checkpoint.screenshotAtMs,row.admission.durationMs);
      if (resource) {
        const images = history.filter(item => item.resourceId);
        const total = images.reduce((sum,item) => sum + item.conditions.pngBytes,0);
        if (images.length >= 3 || total + resource.bytes > 8 * 1024 * 1024 ||
            checkpoint.screenshotAtMs - (images.at(-1)?.screenshotAtMs ?? -Infinity) < 1000) fault('STORAGE_LIMIT');
      }
      const checkpoints = [...history,checkpoint];
      const checkpointBytes = encoder.encode(canonicalObservationJSON(checkpoints)).byteLength;
      if (checkpoints.length > 2000 || checkpointBytes + row.bytes > TOTAL_BYTES) fault('STORAGE_LIMIT');
      const write = () => {
        drafts.put({...row,checkpoints,checkpointBytes});
        done(checkpoint);
      };
      if (resource) addCheckpointPng({tx,receive},resource,write);
      else write();
    });
  });
}

export function readObservationHeader(jobId) {
  identifier(jobId, UUID);
  return transact(['uiDrafts'],'readonly',(tx,receive,done) => {
    receive(tx.objectStore('uiDrafts').get(headerId(jobId)), row => done(row ?? null));
  });
}

export function listObservationHeaders() {
  return transact(['uiDrafts'],'readonly',(tx,receive,done) => {
    receive(tx.objectStore('uiDrafts').getAll(IDBKeyRange.bound(HEADER_PREFIX, HEADER_PREFIX + '\uffff')), done);
  });
}

export async function readObservationDraft(jobId) {
  identifier(jobId, UUID);
  const draft = await transact(['uiDrafts'],'readonly',(tx, receive, done) => {
    const drafts = tx.objectStore('uiDrafts');
    receive(drafts.get(headerId(jobId)), header => {
      if (!header) { done(null); return; }
      receive(drafts.getAll(chunkRange(jobId)), chunks => {
        if (chunks.length !== header.nextSequence || chunks.some((chunk,index) => chunk.sequence !== index)) {
          fault('INTERNAL_ERROR');
        }
        done({header,chunks});
      });
    });
  });
  if (!draft) return null;
  let total = 0;
  for (const row of draft.chunks) {
    const encoded = encoder.encode(canonicalJSON(row.chunk));
    total += encoded.byteLength;
    if (total > TOTAL_BYTES || await digest(encoded) !== row.hash) fault('INTERNAL_ERROR');
  }
  if (total !== draft.header.bytes) fault('INTERNAL_ERROR');
  return draft;
}

export function discardObservation(bindingInput) {
  const binding = actor(snapshot(bindingInput));
  return transact(['uiDrafts'],'readwrite',(tx,receive,done) => {
    const drafts = tx.objectStore('uiDrafts');
    const id = headerId(binding.jobId);
    receive(drafts.get(id), raw => {
      if (!raw) { done(false); return; }
      authorized(raw, binding);
      drafts.delete(id);
      drafts.delete(chunkRange(binding.jobId));
      done(true);
    });
  });
}

export async function getObservationSession(jobId) {
  identifier(jobId, UUID);
  const stored = await transact(['observations'], 'readonly', (tx, receive, done) => {
    receive(tx.objectStore('observations').get(jobId), done);
  });
  if (stored === undefined) return null;
  const {record} = observationRecordMetadata(stored);
  if (await observationHash(record) !== record.contentHash) fault('INTERNAL_ERROR');
  return record;
}

export async function listObservationSessions(analysisId) {
  identifier(analysisId, UUID);
  const rows = await transact(['observations'], 'readonly', (tx, receive, done) => {
    receive(tx.objectStore('observations').index('analysisId').getAll(analysisId), done);
  });
  return rows.map(row => {
    const {record} = observationRecordMetadata(row);
    return {id:record.id,createdAt:record.createdAt,status:record.status,elapsedMs:record.elapsedMs};
  }).sort((a,b) => b.createdAt.localeCompare(a.createdAt) || b.id.localeCompare(a.id)).slice(0,100);
}

export async function publishObservationDraft(bindingInput) {
  const binding = actor(snapshot(bindingInput));
  const draft = await readObservationDraft(binding.jobId);
  if (!draft) fault('JOB_NOT_FOUND');
  const {header, chunks} = draft;
  authorized(header, binding);
  if (header.state !== 'sealed' || header.final.status === 'cancelled') fault('JOB_INTERRUPTED');
  const source = await getPageAnalysis(header.admission.analysisRef.id);
  if (!source || source.contentHash !== header.admission.analysisRef.contentHash ||
      source.documentSessionId !== header.admission.binding.documentSessionId) fault('STALE_DOCUMENT');
  const candidate = await assembleObservation(draft, source);
  const sourceStamp = canonicalJSON(source);
  const headerStamp = canonicalObservationJSON(header);
  const chunkStamps = chunks.map(canonicalJSON);
  const pngIds = [...new Set(candidate.record.checkpoints.map(item => item.resourceId).filter(Boolean))];
  const images = await Promise.all(pngIds.map(id => readResource(id)));
  if (images.some(image => !image || image.mime !== 'image/png')) fault('INTERNAL_ERROR');

  return transact(['analyses','observations','motionAssessments','uiDrafts','resources'], 'readwrite', (tx, receive, done) => {
    const observations = tx.objectStore('observations');
    const analyses = tx.objectStore('analyses');
    const drafts = tx.objectStore('uiDrafts');
    receive(observations.get(binding.jobId), existing => {
      if (existing !== undefined) {
        if (observationRecordMetadata(existing).canonical !== candidate.canonical) fault('REQUEST_CONFLICT');
        done(candidate.record);
        return;
      }
      receive(analyses.get(source.id), liveSource => {
        if (!liveSource || canonicalJSON(liveSource) !== sourceStamp) fault('STALE_DOCUMENT');
        receive(drafts.get(header.id), liveHeader => {
          if (!liveHeader || canonicalObservationJSON(liveHeader) !== headerStamp) fault('JOB_INTERRUPTED');
          receive(drafts.getAll(chunkRange(binding.jobId)), liveChunks => {
            if (liveChunks.length !== chunkStamps.length ||
                liveChunks.some((chunk,index) => canonicalJSON(chunk) !== chunkStamps[index])) fault('JOB_INTERRUPTED');
            const pinned = new Map();
            receive(tx.objectStore('motionAssessments').openCursor(), function assessment(cursor) {
              if (cursor) {
                const {record} = assessmentMetadata(cursor.value);
                for (const ref of [record.referenceSessionRef,record.candidateSessionRef]) {
                  if (pinned.has(ref.id) && pinned.get(ref.id) !== ref.contentHash) fault('AUDIT_UNSUPPORTED_SCHEMA');
                  pinned.set(ref.id,ref.contentHash);
                }
                cursor.continue();
                return;
              }
              const saved = [];
              receive(observations.openCursor(), function next(cursor) {
                if (cursor) {
                  const {record} = observationRecordMetadata(cursor.value);
                  if (pinned.has(record.id)) {
                    if (pinned.get(record.id) !== record.contentHash) fault('AUDIT_UNSUPPORTED_SCHEMA');
                    pinned.delete(record.id);
                  } else saved.push({id:record.id, createdAt:record.createdAt});
                  cursor.continue();
                  return;
                }
                if (pinned.size) fault('AUDIT_UNSUPPORTED_SCHEMA');
                saved.sort((a,b) => b.createdAt.localeCompare(a.createdAt) || b.id.localeCompare(a.id));
                for (const record of saved.slice(4)) observations.delete(record.id);
                checkMetadataQuota(tx, analyses, receive, candidate.byteLength, () => {
                  const write = () => {
                    observations.add(candidate.record);
                    drafts.delete(header.id);
                    drafts.delete(chunkRange(binding.jobId));
                    done(candidate.record);
                  };
                  let remaining = images.length;
                  if (!remaining) write();
                  for (const image of images) receive(tx.objectStore('resources').get(image.id),liveImage => {
                    if (!liveImage || liveImage.bytes !== image.bytes || liveImage.mime !== image.mime) fault('JOB_INTERRUPTED');
                    if (--remaining === 0) write();
                  });
                });
              });
            });
          });
        });
      });
    });
  });
}
