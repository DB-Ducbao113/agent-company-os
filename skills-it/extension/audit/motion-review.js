import {canonicalJSON} from './page-analysis.js';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const HASH = /^[0-9a-f]{64}$/;
const encoder = new TextEncoder();
const exact = (value, keys) => value && typeof value === 'object' && !Array.isArray(value) &&
  Object.keys(value).length === keys.length && keys.every(key => Object.hasOwn(value,key));
const string = (value, pattern) => typeof value === 'string' && pattern.test(value);
const ref = value => exact(value,['id','contentHash']) && string(value.id,UUID) && string(value.contentHash,HASH);
const validDate = value => typeof value === 'string' && Number.isFinite(Date.parse(value)) && new Date(value).toISOString() === value;
const KEYS = ['schemaVersion','id','contentHash','createdAt','supersedesId','referenceSessionRef','candidateSessionRef',
  'checkpointPairs','scope','observations','issues','decision','acceptance'];

export function assessmentMetadata(input) {
  const canonical = canonicalJSON(input);
  const record = JSON.parse(canonical);
  if (!exact(record,KEYS) || record.schemaVersion !== 1 ||
      !string(record.id,UUID) || !string(record.contentHash,HASH) || !validDate(record.createdAt) ||
      (record.supersedesId !== null && !string(record.supersedesId,UUID)) ||
      record.supersedesId === record.id ||
      !ref(record.referenceSessionRef) || !ref(record.candidateSessionRef) ||
      record.referenceSessionRef.id === record.candidateSessionRef.id ||
      !Array.isArray(record.checkpointPairs) || !record.checkpointPairs.length || record.checkpointPairs.length > 9 ||
      !['draft','needs-evidence','accepted-scoped'].includes(record.decision) ||
      (record.decision === 'accepted-scoped' ? !ref(record.acceptance?.sourceAssessmentRef) ||
        record.acceptance.sourceAssessmentRef.id !== record.supersedesId ||
        record.acceptance.localRunConfirmed !== true || record.acceptance.limitationsAcknowledged !== true ||
        record.acceptance.actor !== 'local-user' || !validDate(record.acceptance.acceptedAt)
        : record.acceptance !== null)) {
    throw Object.assign(new Error('Unsupported motion assessment.'),{code:'AUDIT_UNSUPPORTED_SCHEMA'});
  }
  return {record,canonical,byteLength:encoder.encode(canonical).byteLength};
}

export async function assessmentHash(record) {
  const {contentHash,...projection} = record;
  const output = await crypto.subtle.digest('SHA-256',encoder.encode(canonicalJSON(projection)));
  return Array.from(new Uint8Array(output),byte => byte.toString(16).padStart(2,'0')).join('');
}

export function isLocalRebuild(referenceAnalysis,candidateAnalysis) {
  if (!referenceAnalysis || !candidateAnalysis || referenceAnalysis.id === candidateAnalysis.id ||
      referenceAnalysis.documentSessionId === candidateAnalysis.documentSessionId ||
      typeof candidateAnalysis.url !== 'string') return false;
  try {
    const url = new URL(candidateAnalysis.url);
    return ['http:','https:'].includes(url.protocol) && !url.username && !url.password &&
      ['localhost','127.0.0.1','[::1]'].includes(url.hostname);
  } catch { return false; }
}

function matchingPhase(after, before) {
  if (Number.isFinite(after.mediaTime) && Number.isFinite(before.mediaTime)) return Math.abs(after.mediaTime-before.mediaTime) <= .04;
  const a = after.animationPhase, b = before.animationPhase;
  return a && b && a.source === b.source && a.direction === b.direction && a.currentIteration === b.currentIteration &&
    a.playState === b.playState && Number.isFinite(a.progress) && Number.isFinite(b.progress) &&
    Math.abs(a.progress-b.progress) <= .005;
}

function sameViewport(reference, candidate) {
  const a = reference.geometry?.viewport, b = candidate.geometry?.viewport;
  const left = reference.geometry?.cropCss, right = candidate.geometry?.cropCss;
  return a && b && left && right && a.width === b.width && a.height === b.height && a.dpr === b.dpr &&
    ['x','y','width','height'].every(key => Math.abs(left[key]-right[key]) < .6) &&
    ['x','y'].every(key => Math.abs(reference.geometry.scale?.[key]-candidate.geometry.scale?.[key]) < .01);
}

const environmentKeys = ['browserFamily','browserMajor','osFamily','rendererSessionId','zoomFactor',
  'colorScheme','reducedMotion','locale'];

export function compareCheckpointPair(reference, candidate, input) {
  const a = reference.checkpoints.find(item => item.id === input.referenceCheckpointId);
  const b = candidate.checkpoints.find(item => item.id === input.candidateCheckpointId);
  if (!a || !b) throw Object.assign(new Error('Unknown checkpoint.'),{code:'BAD_MESSAGE'});
  const reasonCodes = [];
  if (!a.resourceId || !b.resourceId) reasonCodes.push('IMAGE_MISSING');
  if (!sameViewport(a,b)) reasonCodes.push('GEOMETRY_MISMATCH');
  if (!matchingPhase(a,b)) reasonCodes.push('PHASE_UNCONFIRMED');
  if (a.coverage.status !== 'complete' || b.coverage.status !== 'complete') reasonCodes.push('CHECKPOINT_PARTIAL');
  const leftEnvironment = a.conditions?.environment, rightEnvironment = b.conditions?.environment;
  if (environmentKeys.some(key => leftEnvironment?.[key] == null || rightEnvironment?.[key] == null))
    reasonCodes.push('ENVIRONMENT_UNCONFIRMED');
  else if (environmentKeys.some(key => leftEnvironment[key] !== rightEnvironment[key]))
    reasonCodes.push('ENVIRONMENT_MISMATCH');
  return {
    pair:{referenceCheckpointId:a.id,candidateCheckpointId:b.id,
      status:reasonCodes.length ? 'reference-only' : 'reviewable',reasonCodes,notes:input.notes},
    observation:{referenceAtMs:a.sampleAtMs,candidateAtMs:b.sampleAtMs,
      deltaMs:Number.isFinite(a.sampleAtMs) && Number.isFinite(b.sampleAtMs) ? b.sampleAtMs-a.sampleAtMs : null}
  };
}
