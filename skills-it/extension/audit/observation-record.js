import {canonicalObservationJSON} from './page-analysis.js';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const HASH = /^[0-9a-f]{64}$/;
const NODE = /^[A-Za-z0-9_-]{1,96}$/;
const encoder = new TextEncoder();
const text = (value, pattern) => typeof value === 'string' && pattern.test(value);
const closed = (value, keys) => value && typeof value === 'object' && !Array.isArray(value) &&
  Object.keys(value).length === keys.length && keys.every(key => Object.hasOwn(value,key));
const date = value => typeof value === 'string' && Number.isFinite(Date.parse(value)) &&
  new Date(value).toISOString() === value;
const KEYS = ['schemaVersion','id','contentHash','createdAt','analysisRef','documentSessionId','environment',
  'status','startedAt','endedAt','elapsedMs','limits','coverage','targets','tracks','events','evidence','gaps','checkpoints'];

export function observationRecordMetadata(input) {
  const canonical = canonicalObservationJSON(input);
  const record = JSON.parse(canonical);
  if (!closed(record,KEYS) || record.schemaVersion !== 1 || !text(record.id,UUID) ||
      !text(record.contentHash,HASH) || !text(record.documentSessionId,UUID) ||
      !closed(record.analysisRef,['id','contentHash']) || !text(record.analysisRef.id,UUID) ||
      !text(record.analysisRef.contentHash,HASH) || !date(record.createdAt) || !date(record.startedAt) ||
      !date(record.endedAt) || !['completed','interrupted','failed'].includes(record.status) ||
      !Number.isFinite(record.elapsedMs) || record.elapsedMs < 0 || record.elapsedMs > 60000 ||
      !['targets','tracks','events','evidence','gaps','checkpoints'].every(key => Array.isArray(record[key])) ||
      record.checkpoints.length > 2000 || record.evidence.length || record.events.length > 2000 ||
      record.checkpoints.some(checkpoint => !closed(checkpoint,['id','label','requestedAtMs','sampleAtMs','screenshotAtMs',
        'resourceId','geometry','coverage','conditions','mediaTime','animationPhase','limitations']) ||
        !text(checkpoint.id,UUID) || typeof checkpoint.label !== 'string' || !checkpoint.label.trim() ||
        checkpoint.label.length > 80 || (checkpoint.resourceId !== null && !text(checkpoint.resourceId,HASH)) ||
        !Number.isFinite(checkpoint.requestedAtMs) || checkpoint.requestedAtMs < 0 ||
        checkpoint.requestedAtMs > record.elapsedMs) ||
      !record.targets.length || record.targets.length > 50 || record.tracks.length !== record.targets.length ||
      !record.targets.every(key => text(key,NODE)) || new Set(record.targets).size !== record.targets.length ||
      record.tracks.some((track,index) => !closed(track,['nodeKey','samples']) ||
        track.nodeKey !== record.targets[index] || !Array.isArray(track.samples))) {
    throw Object.assign(new Error('Unsupported observation record.'), {code:'AUDIT_UNSUPPORTED_SCHEMA'});
  }
  return {record, canonical, byteLength:encoder.encode(canonical).byteLength};
}

export async function observationHash(record) {
  const {contentHash, ...projection} = record;
  const hash = await crypto.subtle.digest('SHA-256', encoder.encode(canonicalObservationJSON(projection)));
  return Array.from(new Uint8Array(hash), byte => byte.toString(16).padStart(2,'0')).join('');
}

export async function assembleObservation({header,chunks}, analysis) {
  const {admission, final, startedAt} = header;
  const keys = admission.targets;
  const byNode = new Map(keys.map(nodeKey => [nodeKey, []]));
  const events = [], gaps = [];
  for (const {chunk} of chunks) {
    for (const {nodeKey,...sample} of chunk.samples) byNode.get(nodeKey).push(sample);
    events.push(...chunk.events);
    gaps.push(...chunk.gaps);
  }
  const reasons = [...(final.limitations ?? [])];
  if (final.status !== 'completed') reasons.push('SESSION_INCOMPLETE');
  if (gaps.length) reasons.push('SESSION_HAS_GAPS');
  if (keys.some(key => !byNode.get(key).length)) reasons.push('TARGET_WITHOUT_SAMPLES');
  const record = {
    schemaVersion:1, id:admission.jobId, contentHash:'', createdAt:final.endedAt,
    analysisRef:admission.analysisRef, documentSessionId:admission.binding.documentSessionId,
    environment:analysis.environment, status:final.status, startedAt, endedAt:final.endedAt, elapsedMs:final.elapsedMs,
    limits:{durationMs:admission.durationMs, targetCount:50, sampleHz:10, byteLimit:8388608, eventCount:2000},
    coverage:{mainFrameOnly:true,status:reasons.length ? 'partial' : 'complete',limitedReasons:reasons,
      chunkCount:chunks.length},
    targets:keys, tracks:keys.map(nodeKey => ({nodeKey,samples:byNode.get(nodeKey)})),
    events, evidence:[], gaps, checkpoints:header.checkpoints ?? []
  };
  record.contentHash = await observationHash(record);
  return observationRecordMetadata(record);
}
