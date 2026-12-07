import {database} from '../db.js';
import {AuditControlError} from './control.js';
import {checkMetadataQuota,getPageAnalysis} from './analysis-repository.js';
import {sourceTransaction} from './source-retention.js';
import {getObservationSession} from './observation-journal.js';
import {observationRecordMetadata} from './observation-record.js';
import {assessmentHash,assessmentMetadata,compareCheckpointPair,isLocalRebuild} from './motion-review.js';
import {canonicalJSON} from './page-analysis.js';
import {readResource} from './resource-repository.js';

const fail = code => { throw new AuditControlError(code); };

function reference(record) {
  return {id:record.id,contentHash:record.contentHash};
}

async function readAssessment(id) {
  const db = await database();
  try {
    const stored = await new Promise((resolve,reject) => {
      const tx = db.transaction('motionAssessments','readonly');
      const request = tx.objectStore('motionAssessments').get(id);
      tx.oncomplete = () => resolve(request.result);
      tx.onabort = () => reject(tx.error);
    });
    if (!stored) return null;
    const {record} = assessmentMetadata(stored);
    if (await assessmentHash(record) !== record.contentHash) fail('INTERNAL_ERROR');
    return record;
  } finally { db.close(); }
}

async function sessions(referenceRef, candidateRef) {
  if (referenceRef.id === candidateRef.id) fail('BAD_MESSAGE');
  const referenceSession = await getObservationSession(referenceRef.id);
  const candidateSession = await getObservationSession(candidateRef.id);
  if (referenceSession?.contentHash !== referenceRef.contentHash ||
      candidateSession?.contentHash !== candidateRef.contentHash) fail('AUDIT_RECORD_NOT_FOUND');
  const images = new Set([referenceSession,candidateSession]
    .flatMap(session=>session.checkpoints.map(mark=>mark.resourceId)).filter(Boolean));
  for (const id of images) if ((await readResource(id))?.mime !== 'image/png') fail('AUDIT_RECORD_NOT_FOUND');
  return [referenceSession,candidateSession];
}

async function store(record, sources, parent = null) {
  const previous = await readAssessment(record.id);
  const {createdAt,contentHash,acceptance,...fields} = record;
  const compare = value => {
    const {createdAt,contentHash,acceptance,...other} = value;
    return canonicalJSON({...other,acceptance:acceptance ? {...acceptance,acceptedAt:null} : null});
  };
  if (previous) {
    if (compare(previous) !== compare(record)) fail('REQUEST_CONFLICT');
    return reference(previous);
  }
  const prepared = assessmentMetadata({...fields,createdAt,acceptance,contentHash:await assessmentHash(record)});
  const stamps = sources.map(source => observationRecordMetadata(source).canonical);
  const parentStamp = parent ? assessmentMetadata(parent).canonical : null;
  const db = await database();
  try {
    return await sourceTransaction(db, ({tx,receive,done}) => {
      const records = tx.objectStore('motionAssessments');
      const obs = tx.objectStore('observations');
      receive(records.get(record.id), occupied => {
        if (occupied) {
          if (compare(assessmentMetadata(occupied).record) !== compare(record)) fail('REQUEST_CONFLICT');
          done(reference(occupied));
          return;
        }
        const dependencies = sources.map((session,index) => ({store:obs,id:session.id,stamp:stamps[index],
          inspect:observationRecordMetadata}));
        if (parent) dependencies.push({store:records,id:parent.id,stamp:parentStamp,inspect:assessmentMetadata});
        let remaining = dependencies.length;
        for (const edge of dependencies) receive(edge.store.get(edge.id), value => {
          if (!value || edge.inspect(value).canonical !== edge.stamp) fail('AUDIT_RECORD_NOT_FOUND');
          if (--remaining === 0) checkMetadataQuota(tx,tx.objectStore('analyses'),receive,prepared.byteLength,() => {
            records.add(prepared.record);
            done(reference(prepared.record));
          });
        });
      });
    });
  } finally { db.close(); }
}

export function createMotionReviewCapabilities() {
  return Object.freeze({
    async SAVE_MOTION_ASSESSMENT({request}) {
      const {referenceSessionRef,candidateSessionRef,pairs,reviewedBehavior,issues,supersedesRef} = request.payload;
      const parent = supersedesRef ? await readAssessment(supersedesRef.id) : null;
      if (supersedesRef && (parent?.contentHash !== supersedesRef.contentHash ||
          parent.referenceSessionRef.id !== referenceSessionRef.id ||
          parent.referenceSessionRef.contentHash !== referenceSessionRef.contentHash)) fail('AUDIT_RECORD_NOT_FOUND');
      const sources = await sessions(referenceSessionRef,candidateSessionRef);
      const rows = pairs.map(pair => compareCheckpointPair(sources[0],sources[1],pair));
      return store({
        schemaVersion:1,id:request.requestId,contentHash:'',createdAt:new Date().toISOString(),supersedesId:parent?.id ?? null,
        referenceSessionRef,candidateSessionRef,checkpointPairs:rows.map(row=>row.pair),
        scope:{reviewedBehavior},observations:rows.map(row=>row.observation),issues,
        decision:rows.some(row=>row.pair.status==='reviewable') ? 'draft' : 'needs-evidence',
        acceptance:null
      },sources,parent);
    },
    async ACCEPT_MOTION_ASSESSMENT({request}) {
      const base = await readAssessment(request.payload.assessmentRef.id);
      if (!base || base.contentHash !== request.payload.assessmentRef.contentHash) fail('AUDIT_RECORD_NOT_FOUND');
      if (base.decision !== 'draft' || !base.checkpointPairs.some(pair=>pair.status==='reviewable') ||
          base.issues.some(issue=>issue.severity==='critical') || !base.scope.reviewedBehavior.trim()) {
        fail('OPERATION_NOT_READY');
      }
      const sources = await sessions(base.referenceSessionRef,base.candidateSessionRef);
      if (!base.checkpointPairs.some(pair=>compareCheckpointPair(...sources,pair).pair.status==='reviewable'))
        fail('OPERATION_NOT_READY');
      const analyses = await Promise.all(sources.map(session=>getPageAnalysis(session.analysisRef.id)));
      if (analyses.some((analysis,index)=>analysis?.contentHash !== sources[index].analysisRef.contentHash))
        fail('AUDIT_RECORD_NOT_FOUND');
      if (!isLocalRebuild(analyses[0],analyses[1])) fail('OPERATION_NOT_READY');
      const now = new Date().toISOString();
      return store({
        ...base,id:request.requestId,createdAt:now,supersedesId:base.id,decision:'accepted-scoped',
        acceptance:{actor:'local-user',acceptedAt:now,sourceAssessmentRef:reference(base),
          localRunConfirmed:true,limitationsAcknowledged:true}
      },sources,base);
    },
    async GET_MOTION_ASSESSMENT({request}) {
      const record = await readAssessment(request.payload.id);
      if (!record) fail('AUDIT_RECORD_NOT_FOUND');
      return {record};
    },
    async LIST_MOTION_ASSESSMENTS({request}) {
      const {sessionId} = request.payload;
      const db = await database();
      try {
        const rows = await new Promise((resolve,reject) => {
          const tx = db.transaction('motionAssessments','readonly');
          const store = tx.objectStore('motionAssessments');
          const primary = store.index('referenceSessionId').getAll(sessionId,100);
          const secondary = store.index('candidateSessionId').getAll(sessionId,100);
          tx.oncomplete = () => resolve([...primary.result,...secondary.result]);
          tx.onabort = () => reject(tx.error);
        });
        return {items:rows.map(value => {
          const {record} = assessmentMetadata(value);
          return {id:record.id,decision:record.decision,createdAt:record.createdAt};
        }).sort((a,b)=>b.createdAt.localeCompare(a.createdAt)).slice(0,100)};
      } finally { db.close(); }
    }
  });
}
