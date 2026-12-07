import {AuditDataError, canonicalJSON, verifyPageAnalysis} from './page-analysis.js';

const KEY = 'rlAuditEphemeral:v1';
const ITEM_BYTES = 1024 * 1024;
const TOTAL_BYTES = 4 * ITEM_BYTES;
const CONTROL_RESERVE_BYTES = ITEM_BYTES;
const TAB_LIMIT = 10;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const encoder = new TextEncoder();
const size = value => encoder.encode(JSON.stringify(value)).byteLength;
const sameRef = (a, b) => a.jobId === b.jobId && a.ephemeralAnalysisId === b.ephemeralAnalysisId &&
  a.contentHash === b.contentHash;

function fail(code) {
  const error = new Error(code);
  error.code = code;
  throw error;
}

function resultBinding(job, entry) {
  const {ref, record} = entry;
  const binding = job.binding ?? {};
  const {tabId, windowId, documentId, expectedOrigin, documentSessionId, generation, analysisMode = 'autorun'} = binding;
  if (job.id !== ref.jobId || job.state !== 'succeeded' ||
      job.result?.ephemeralAnalysisId !== ref.ephemeralAnalysisId ||
      job.result.contentHash !== ref.contentHash ||
      !Number.isSafeInteger(tabId) || tabId < 0 || !Number.isSafeInteger(windowId) || windowId < 0 ||
      typeof documentId !== 'string' || !/^[\x20-\x7e]{1,128}$/.test(documentId) ||
      documentSessionId !== record.documentSessionId || generation !== record.collection.generation ||
      !['autorun', 'manual'].includes(analysisMode) ||
      record.url === null || new URL(record.url).origin !== expectedOrigin) fail('BAD_MESSAGE');
  return {tabId, windowId, documentId, expectedOrigin, documentSessionId, generation, analysisMode};
}

/** Only one worker adapter owns this key. A single session write changes the published pointer. */
export function createEphemeralAnalysisStore({storage, isCurrent}) {
  let writes = Promise.resolve();
  function serialize(signal, action) {
    function check() { if (signal?.aborted) fail('JOB_INTERRUPTED'); }
    const work = writes.then(async () => {
      check();
      const saved = (await storage.get(KEY))[KEY];
      check();
      const state = saved ?? {order:0,entries:[]};
      return action(state, check, saved ? size(saved) : 0);
    });
    writes = work.catch(() => {});
    return work;
  }

  async function persist(state, check, previousBytes, authorize) {
    if (state.entries.reduce((bytes, entry) => bytes + size(entry.record), 0) > TOTAL_BYTES) fail('STORAGE_LIMIT');
    const bytes = size(state);
    if (bytes > previousBytes) {
      let current, replaced;
      try {
        current = await storage.getBytesInUse(null);
        replaced = await storage.getBytesInUse(KEY);
      } catch {
        fail('STORAGE_LIMIT');
      }
      if (current - replaced + bytes + KEY.length > storage.QUOTA_BYTES - CONTROL_RESERVE_BYTES) {
        fail('STORAGE_LIMIT');
      }
    }
    // Quota reads can yield while the document changes. Authorize immediately before the native write.
    if (authorize) await authorize();
    check();
    try {
      await storage.set({[KEY]:state});
    } catch {
      // Chrome can reject at its native limit even when this estimate fits.
      fail('STORAGE_LIMIT');
    }
  }

  async function discard(state, entry, check) {
    const previousBytes = size(state);
    state.entries = state.entries.filter(candidate => candidate !== entry);
    await persist(state, check, previousBytes);
  }

  async function current(binding, check, signal) {
    const valid = await isCurrent(binding, signal);
    check();
    return valid === true;
  }

  function readPublished(matches, signal) {
    return serialize(signal, async (state, check) => {
      const entry = state.entries.find(candidate => candidate.binding && matches(candidate));
      if (!entry) return null;
      if (await current(entry.binding, check, signal)) return {ref:entry.ref,record:entry.record,binding:entry.binding};
      await discard(state, entry, check);
      return null;
    });
  }

  return Object.freeze({
    async stage({jobId, record}, {signal} = {}) {
      if (signal?.aborted) fail('JOB_INTERRUPTED');
      if (typeof jobId !== 'string' || !UUID.test(jobId)) fail('BAD_MESSAGE');
      // Snapshot before the first await so the digest and the stored record cover the same bytes.
      try {
        record = JSON.parse(canonicalJSON(record));
      } catch (error) {
        fail(error instanceof AuditDataError && error.code === 'LIMIT_EXCEEDED' ? 'STORAGE_LIMIT' : 'BAD_MESSAGE');
      }
      return serialize(signal, async (state, check, previousBytes) => {
        const verified = await verifyPageAnalysis(record);
        check();
        if (!verified.ok) fail('BAD_MESSAGE');
        const ref = {jobId,ephemeralAnalysisId:record.id,contentHash:record.contentHash};
        const existing = state.entries.find(entry => entry.ref.ephemeralAnalysisId === record.id);
        if (existing) {
          if (!sameRef(existing.ref,ref)) fail('BAD_MESSAGE');
          return ref;
        }
        state.entries.push({ref,record,order:++state.order,binding:null});
        await persist(state,check,previousBytes);
        return ref;
      });
    },
    peek(ref,{signal} = {}) {
      return serialize(signal,async (state,check) => {
        const entry = state.entries.find(candidate => sameRef(candidate.ref,ref));
        if (!entry) return null;
        if (!entry.binding) return {...entry.ref,status:'pending'};
        if (await current(entry.binding, check, signal)) return {...entry.ref,status:'published'};
        await discard(state,entry,check);
        return null;
      });
    },
    publish(ref, job, {signal} = {}) {
      return serialize(signal, async (state, check, previousBytes) => {
        const entry = state.entries.find(candidate => sameRef(candidate.ref, ref));
        if (!entry) fail('AUDIT_RESULT_EXPIRED');
        const binding = resultBinding(job, entry);
        if (entry.binding) {
          const storedBinding = {analysisMode: 'autorun', ...entry.binding};
          if (Object.keys(binding).some(key => storedBinding[key] !== binding[key])) fail('BAD_MESSAGE');
        }
        const newer = state.entries.some(other => other !== entry && other.binding?.tabId === binding.tabId && (
          other.binding.documentSessionId === binding.documentSessionId
            ? other.binding.generation >= binding.generation
            : other.order > entry.order
        ));
        async function assertCurrent() {
          if (newer || !await current(binding, check, signal)) {
            await discard(state, entry, check);
            fail('AUDIT_RESULT_EXPIRED');
          }
        }
        if (entry.binding) return assertCurrent();
        const pending = state.entries.filter(candidate => !candidate.binding);
        const others = state.entries.filter(other => other.binding && other.binding.tabId !== binding.tabId);
        // Preserve the original state for exact cleanup if authorization disappears during quota reads.
        const published = {...entry, binding};
        const entries = [published, ...pending.filter(candidate => candidate !== entry),
          ...others.slice(0, TAB_LIMIT - 1)];
        await persist({...state, entries}, check, previousBytes, assertCurrent);
      });
    },
    discardExact(ref,{signal} = {}) {
      return serialize(signal,async (state,check) => {
        const entry = state.entries.find(candidate => sameRef(candidate.ref,ref));
        if (entry) await discard(state,entry,check);
      });
    },
    listPending({cursor,limit},{signal} = {}) {
      return serialize(signal,state => {
        const ordered = state.entries.filter(entry => !entry.binding).map(entry => entry.ref)
          .sort((a,b) => a.ephemeralAnalysisId.localeCompare(b.ephemeralAnalysisId,'en'));
        const remaining = cursor
          ? ordered.filter(ref => ref.ephemeralAnalysisId.localeCompare(cursor,'en') > 0)
          : ordered;
        const items = remaining.slice(0,limit);
        return {items,cursor:remaining.length > items.length ? items.at(-1).ephemeralAnalysisId : null};
      });
    },
    readCurrent(tabId,{signal} = {}) {
      return readPublished(entry => entry.binding.tabId === tabId, signal);
    },
    readById(id, {signal} = {}) {
      return readPublished(entry => entry.ref.ephemeralAnalysisId === id, signal);
    },
    prunePublished({tabId, revokedOrigin, signal} = {}) {
      return serialize(signal,async (state,check,previousBytes) => {
        const kept = [];
        for (const entry of state.entries) {
          if (entry.binding && entry.binding.expectedOrigin === revokedOrigin) continue;
          if (!entry.binding || (tabId !== undefined && entry.binding.tabId !== tabId) ||
              await current(entry.binding, check, signal)) kept.push(entry);
        }
        if (kept.length !== state.entries.length) await persist({...state,entries:kept},check,previousBytes);
      });
    }
  });
}
