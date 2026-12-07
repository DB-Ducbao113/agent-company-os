import {auditFailure} from './protocol.js';
import {hostPatternForOrigin, normalizeOrigin} from './site-policy.js';

function fail(code) {
  const error = auditFailure(null, code).error;
  throw Object.assign(new Error(error.message), {code: error.code});
}

function resultFor(receipt) {
  if (receipt.state === 'failed') fail(receipt.error.code);
  if (receipt.state !== 'succeeded') fail('JOB_INTERRUPTED');
  const {origin, enabled} = receipt.result;
  return {origin, enabled};
}

export function createSiteControl({policies, permissions, jobs, registration, lifecycle}) {
  let queue = Promise.resolve();

  async function update({request, actor, fingerprint}) {
    const {origin, enabled} = request.payload;
    let canonical;
    try { canonical = normalizeOrigin(origin); } catch { fail('BAD_MESSAGE'); }
    if (origin !== canonical || actor.kind !== 'ui') fail('BAD_MESSAGE');

    const existing = await jobs.getAuditReceipt(request.requestId);
    if (existing && (existing.type !== request.type || existing.payloadHash !== fingerprint ||
        existing.actorKey !== actor.actorKey || existing.jobId !== null)) fail('REQUEST_CONFLICT');
    if (existing && existing.state !== 'pending') return resultFor(existing);

    const now = Date.now();
    const pending = existing || {
      requestId: request.requestId, type: request.type, payloadHash: fingerprint,
      actorKey: actor.actorKey, jobId: null, state: 'pending', result: null, error: null,
      createdAt: new Date(now).toISOString(), expiresAt: new Date(now + 86400000).toISOString()
    };
    if (!existing) {
      const claim = await jobs.commitAuditReceipt(pending, 'missing');
      if (claim.outcome === 'replayed') return resultFor(claim.receipt);
      if (claim.outcome !== 'created') fail('JOB_INTERRUPTED');
    }

    async function finish(errorCode) {
      const final = {...pending,
        state: errorCode ? 'failed' : 'succeeded',
        result: errorCode ? null : {kind: 'site-policy', origin, enabled},
        error: errorCode ? auditFailure(null, errorCode).error : null};
      const commit = await jobs.commitAuditReceipt(final, 'pending');
      if (!commit.receipt) fail('JOB_INTERRUPTED');
      return resultFor(commit.receipt);
    }

    if (enabled && await permissions.contains({origins: [hostPatternForOrigin(origin)]}) !== true) {
      return finish('PERMISSION_DENIED');
    }
    if (existing) {
      // After interruption, confirm the effect already stored. Reapplying the
      // old command could undo a newer choice from another popup.
      const saved = await policies.get(origin);
      if ((saved?.enabled === true) !== enabled) return finish('JOB_INTERRUPTED');
    }
    if (enabled) {
      try { await registration.enable(origin); }
      catch (error) {
        const code = error?.code;
        return finish(['PERMISSION_DENIED', 'OPERATION_NOT_READY'].includes(code) ? code : 'INTERNAL_ERROR');
      }
    }
    if (!existing) {
      try { await policies.setEnabled(origin, enabled); }
      catch (error) {
        if (enabled) await registration.removeUnused(origin).catch(() => {});
        throw error;
      }
    }
    const saved = await policies.get(origin);
    if ((saved?.enabled === true) !== enabled) return finish('INTERNAL_ERROR');
    if (enabled) {
      // A permissions event can reconcile between preparation and the policy
      // write. Recheck registration with the committed policy now visible.
      await registration.enable(origin);
      // The saved future-navigation registration is authoritative. Existing
      // tabs can close or navigate while the worker is warming them up.
      await registration.injectOpen(origin).catch(() => {});
    } else {
      await lifecycle.stopOrigin(origin);
      await registration.removeUnused(origin);
    }
    return finish(null);
  }

  return context => {
    const result = queue.then(() => update(context));
    queue = result.catch(() => {});
    return result;
  };
}
