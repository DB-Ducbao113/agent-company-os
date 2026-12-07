import {AuditControlError} from './control.js';
import {getPageAnalysis} from './analysis-repository.js';
import {
  appendObservationCheckpoint, appendObservationChunk, beginObservation, discardObservation,
  getObservationSession, listObservationHeaders,
  listObservationSessions,
  publishObservationDraft, readObservationHeader, sealObservation
} from './observation-journal.js';
import {createCheckpoint} from './observation-checkpoint.js';

const OBSERVATION_FILES = ['audit/motion-sampler-core.js','audit/observation-content.js'];
const fail = code => { throw new AuditControlError(code); };

function actorOf(row) {
  const {jobId,token,binding} = row.admission;
  return {jobId,token,documentId:binding.documentId};
}

function observedEnd(row) {
  return Math.max(row.lastEvent,row.lastGapEnd,...Object.values(row.lastTimes));
}

function summary(row, final = row.final) {
  return {
    jobId:row.admission.jobId, status:final?.status ?? 'recording', chunks:final?.chunks ?? row.nextSequence,
    elapsedMs:final?.elapsedMs ?? observedEnd(row)
  };
}

function lostSource(error) {
  return error?.code === 'PERMISSION_REVOKED' || error?.code === 'STALE_DOCUMENT';
}

export async function interruptOriginObservations(chromeApi, origin) {
  const headers = await listObservationHeaders();
  const matching = headers.filter(row => row.state === 'recording' && row.admission.binding.expectedOrigin === origin);
  await Promise.allSettled(matching.map(async row => {
    const {jobId,binding} = row.admission;
    await sealObservation(actorOf(row),'interrupted',null,['SITE_DISABLED']);
    await chromeApi.tabs.sendMessage(binding.tabId,{
      type:'RL_OBSERVATION_CONTROL_V1',jobId,action:'stop'
    },{documentId:binding.documentId});
  }));
}

export function createObservationCapabilities({chromeApi, store, sourceGuard}) {
  let starts = Promise.resolve();
  let marks = Promise.resolve();

  function identity(row) {
    const {tabId,windowId,documentId,expectedOrigin} = row.admission.binding;
    return {tabId,windowId,documentId,expectedOrigin};
  }

  async function refresh(row) {
    if (row.state === 'sealed') return row;
    let interrupted = Date.now() > row.expiresAt;
    if (!interrupted) {
      try { await sourceGuard.assertBinding(identity(row)); }
      catch (error) {
        if (!lostSource(error)) throw error;
        interrupted = true;
      }
    }
    if (!interrupted) return row;
    const final = await sealObservation(actorOf(row), 'interrupted', null, ['DOCUMENT_LOST']);
    return {...row,state:'sealed',final};
  }

  async function start({request,fingerprint}) {
    const headers = await listObservationHeaders();
    const previous = headers.find(row => row.admission.requestId === request.requestId);
    if (previous) {
      if (previous.admission.requestHash !== fingerprint) fail('REQUEST_CONFLICT');
      return {jobId:previous.admission.jobId};
    }

    const {analysisRef,targetNodeKeys,durationMs=30000} = request.payload;
    const saved = await getPageAnalysis(analysisRef.id);
    if (!saved) fail('AUDIT_RECORD_NOT_FOUND');
    if (saved.contentHash !== analysisRef.contentHash) fail('BAD_MESSAGE');
    const available = await store.readById(saved.id);
    if (!available || available.record.contentHash !== saved.contentHash) fail('STALE_DOCUMENT');
    const {tabId,windowId,documentId,documentSessionId,expectedOrigin} = available.binding;
    const binding = {tabId,windowId,documentId,documentSessionId,expectedOrigin};
    const active = headers.find(row => row.state === 'recording' && row.admission.binding.documentId === documentId);
    if (active && (await refresh(active)).state === 'recording') fail('ANALYSIS_BUSY');
    const privateId = {jobId:crypto.randomUUID(),token:crypto.randomUUID()};
    const targets = targetNodeKeys;
    const {videoTargets} = await beginObservation({...privateId,binding,analysisRef,targets,durationMs,
      requestId:request.requestId,requestHash:fingerprint});

    try {
      await chromeApi.tabs.update(tabId,{active:true});
      await sourceGuard.assertBinding({tabId,windowId,documentId,expectedOrigin});
      const target = {tabId,documentIds:[documentId]};
      await chromeApi.scripting.executeScript({target,world:'ISOLATED',files:OBSERVATION_FILES});
      const [reply] = await chromeApi.scripting.executeScript({
        target,world:'ISOLATED',
        args:[JSON.stringify({...privateId,expectedOrigin,targets,videoTargets,durationMs})],
        func: serialized => globalThis[Symbol.for('rebuild-lens.observation-content.v1')]?.start(JSON.parse(serialized))
      });
      if (reply?.documentId !== documentId || reply.frameId !== 0 || reply.result !== true) fail('STALE_DOCUMENT');
    } catch (error) {
      // A late delivery can already have committed samples. Preserve them when sealing.
      const final = await sealObservation({...privateId,documentId}, 'interrupted', null, ['DELIVERY_FAILED']);
      if (!final.chunks) await discardObservation({...privateId,documentId});
      if (lostSource(error)) throw error;
      fail('OPERATION_NOT_READY');
    }
    return {jobId:privateId.jobId};
  }

  async function contentSource(payload, actor) {
    const row = await readObservationHeader(payload.jobId);
    if (!row) fail('JOB_NOT_FOUND');
    const binding = row.admission.binding;
    if (actor.kind !== 'content' || actor.tabId !== binding.tabId || actor.windowId !== binding.windowId ||
        actor.documentId !== binding.documentId || actor.origin !== binding.expectedOrigin ||
        row.admission.token !== payload.token) fail('UNAUTHORIZED_SENDER');
    await sourceGuard.assertBinding(identity(row));
    return row;
  }

  async function mark({request}) {
    const {jobId,label,image} = request.payload;
    const row = await readObservationHeader(jobId);
    if (!row) fail('JOB_NOT_FOUND');
    const prior = (row.checkpoints ?? []).find(item => item.id === request.requestId);
    if (prior) {
      if (prior.label !== label || prior.conditions.imageRequested !== image) fail('REQUEST_CONFLICT');
      return {id:prior.id,resourceId:prior.resourceId,limitations:prior.limitations};
    }
    if ((await refresh(row)).state === 'sealed') fail('JOB_INTERRUPTED');
    const {checkpoint,resource} = await createCheckpoint(chromeApi,sourceGuard,row,{
      id:request.requestId,label,wantsImage:image
    });
    let recorded;
    try { recorded = await appendObservationCheckpoint(actorOf(row),checkpoint,resource); }
    catch (error) {
      if (!resource || error.code !== 'STORAGE_LIMIT') throw error;
      recorded = await appendObservationCheckpoint(actorOf(row),{
        ...checkpoint, resourceId:null, screenshotAtMs:null, coverage:{status:'partial'},
        conditions:{...checkpoint.conditions,pngBytes:0,screenshotTiming:null},
        limitations:[...checkpoint.limitations,'IMAGE_LIMIT']
      });
    }
    return {id:recorded.id,resourceId:recorded.resourceId,limitations:recorded.limitations};
  }

  return Object.freeze({
    START_OBSERVATION(context) {
      const result = starts.then(() => start(context));
      starts = result.catch(() => {});
      return result;
    },
    MARK_OBSERVATION_CHECKPOINT(context) {
      const result = marks.then(() => mark(context));
      marks = result.catch(() => {});
      return result;
    },
    async GET_ACTIVE_OBSERVATION({request}) {
      const rows = await listObservationHeaders();
      const row = rows.find(item => item.state === 'recording' && item.admission.binding.tabId === request.payload.tabId);
      return {jobId:row && (await refresh(row)).state === 'recording' ? row.admission.jobId : null};
    },
    async OBSERVATION_CHUNK({request,actor}) {
      const row = await contentSource(request.payload, actor);
      return appendObservationChunk(actorOf(row),request.payload.sequence,request.payload.chunk);
    },
    async OBSERVATION_FINISH({request,actor}) {
      const {status,elapsedMs,limitations} = request.payload;
      const row = await contentSource(request.payload, actor);
      const final = await sealObservation(actorOf(row),status,elapsedMs,limitations);
      return {...summary(row,final),chunks:final.chunks};
    },
    async STOP_OBSERVATION({request}) {
      const {jobId,action} = request.payload;
      let row = await readObservationHeader(jobId);
      if (!row) fail('JOB_NOT_FOUND');
      row = await refresh(row);
      if (row.state === 'sealed') return summary(row);
      const {tabId,documentId} = row.admission.binding;
      if (action === 'resume') await chromeApi.tabs.update(tabId,{active:true});
      let ack = false;
      try {
        const response = await chromeApi.tabs.sendMessage(tabId,{type:'RL_OBSERVATION_CONTROL_V1',jobId,action},{documentId});
        ack = response?.ack === true;
      } catch {}
      if (!ack) {
        const current = await readObservationHeader(jobId);
        const final = await sealObservation(actorOf(current),'interrupted',null,['COLLECTOR_UNAVAILABLE']);
        return {...summary(current,final),chunks:final.chunks};
      }
      return summary(await readObservationHeader(jobId));
    },
    async GET_OBSERVATION_JOB({request}) {
      const {jobId} = request.payload;
      const row = await readObservationHeader(jobId);
      if (row) return summary(await refresh(row));
      const saved = await getObservationSession(jobId);
      if (!saved) fail('JOB_NOT_FOUND');
      return {jobId,status:'saved',chunks:saved.coverage.chunkCount,elapsedMs:saved.elapsedMs};
    },
    async SAVE_OBSERVATION({request}) {
      const {jobId} = request.payload;
      let record = await getObservationSession(jobId);
      if (!record) {
        const draft = await readObservationHeader(jobId);
        if (!draft) fail('JOB_NOT_FOUND');
        await refresh(draft);
        try { record = await publishObservationDraft(actorOf(draft)); }
        catch (error) {
          if (error.code !== 'JOB_NOT_FOUND') throw error;
          record = await getObservationSession(jobId);
          if (!record) throw error;
        }
      }
      return {id:record.id,contentHash:record.contentHash};
    },
    async DISCARD_OBSERVATION({request}) {
      const {jobId} = request.payload;
      const row = await readObservationHeader(jobId);
      if (row) {
        if (row.state !== 'sealed') fail('ANALYSIS_BUSY');
        await discardObservation(actorOf(row));
      }
      return {jobId};
    },
    async GET_OBSERVATION_SESSION({request}) {
      const record = await getObservationSession(request.payload.jobId);
      if (!record) fail('AUDIT_RECORD_NOT_FOUND');
      return {record};
    },
    async LIST_OBSERVATION_SESSIONS({request}) {
      return {items:await listObservationSessions(request.payload.analysisId)};
    }
  });
}
