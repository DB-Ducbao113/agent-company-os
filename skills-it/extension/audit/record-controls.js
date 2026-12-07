import {auditFailure} from './protocol.js';
import {AuditControlError} from './control.js';
import * as jobs from './jobs.js';
import {getPageAnalysis, listPageAnalyses, saveUserPageAnalysis} from './analysis-repository.js';
import {verifyPageAnalysis} from './page-analysis.js';
import {deletePageAnalysis} from '../db.js';

function fail(code) { throw new AuditControlError(code); }

function receiptResult(receipt) {
  if (receipt.state === 'failed') fail(receipt.error.code);
  if (receipt.state !== 'succeeded') fail('JOB_INTERRUPTED');
  const {kind, ...data} = receipt.result;
  return data;
}

function checkedReceipt(receipt, request, fingerprint, actorKey) {
  if (receipt.type !== request.type || receipt.payloadHash !== fingerprint ||
      receipt.actorKey !== actorKey || receipt.jobId !== null) fail('REQUEST_CONFLICT');
  return receipt;
}

export function createAuditRecordCapabilities(store) {
  let mutations = Promise.resolve();

  function modify(operation) {
    return context => {
      const result = mutations.then(() => apply(context, operation));
      mutations = result.catch(() => {});
      return result;
    };
  }

  async function apply({request, actor, fingerprint}, operation) {
    const existing = await jobs.getAuditReceipt(request.requestId);
    if (existing && checkedReceipt(existing, request, fingerprint, actor.actorKey).state !== 'pending') {
      return receiptResult(existing);
    }
    let pending = existing;
    if (!pending) {
      const now = Date.now();
      pending = {
        requestId:request.requestId, type:request.type, payloadHash:fingerprint, actorKey:actor.actorKey,
        jobId:null, state:'pending', result:null, error:null, createdAt:new Date(now).toISOString(),
        expiresAt:new Date(now + 86400000).toISOString()
      };
      const claim = await jobs.commitAuditReceipt(pending, 'missing');
      if (claim.outcome === 'replayed') return receiptResult(claim.receipt);
      if (claim.outcome !== 'created') fail('JOB_INTERRUPTED');
    }

    let result = null, error = null;
    try {
      result = await operation(request.payload, Boolean(existing));
    } catch (cause) {
      const code = cause?.code === 'AUDIT_LIMIT_EXCEEDED' ? 'STORAGE_LIMIT' : cause?.code;
      error = auditFailure(null, code || 'INTERNAL_ERROR').error;
    }
    const outcome = await jobs.commitAuditReceipt({...pending, result, error, state:error ? 'failed' : 'succeeded'}, 'pending');
    if (!outcome.receipt) fail('JOB_INTERRUPTED');
    return receiptResult(outcome.receipt);
  }

  return Object.freeze({
    async GET_CURRENT_ANALYSIS({request}) {
      const available = await store.readCurrent(request.payload.tabId);
      if (!available) fail('AUDIT_RESULT_EXPIRED');
      if (!(await verifyPageAnalysis(available.record)).ok) fail('INTERNAL_ERROR');
      return {record:available.record};
    },
    SAVE_ANALYSIS: modify(async ({ephemeralAnalysisId}, recovering) => {
      if (recovering) {
        const saved = await getPageAnalysis(ephemeralAnalysisId);
        if (!saved) fail('JOB_INTERRUPTED');
        return {kind:'record', id:saved.id, contentHash:saved.contentHash};
      }
      const available = await store.readById(ephemeralAnalysisId);
      if (!available) fail('AUDIT_RESULT_EXPIRED');
      const {record} = await saveUserPageAnalysis(available.record);
      return {kind:'record', id:record.id, contentHash:record.contentHash};
    }),
    async GET_AUDIT_RECORD({request}) {
      const record = await getPageAnalysis(request.payload.id);
      if (!record) fail('AUDIT_RECORD_NOT_FOUND');
      return {record};
    },
    LIST_AUDIT_RECORDS({request}) {
      const {kind, ...query} = request.payload;
      return listPageAnalyses(query);
    },
    DELETE_AUDIT_RECORD: modify(async ({id}, recovering) => {
      if (recovering) {
        if (await getPageAnalysis(id)) fail('JOB_INTERRUPTED');
      } else if (!await deletePageAnalysis(id)) {
        fail('AUDIT_RECORD_NOT_FOUND');
      }
      return {kind:'deleted', id};
    })
  });
}
