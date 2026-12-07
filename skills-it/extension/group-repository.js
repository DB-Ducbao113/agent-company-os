import {database} from './db.js';
import {readComparisonSource} from './comparison-repository.js';
import {captureSnapshot, sourceTransaction, SourceRetentionError} from './audit/source-retention.js';
import {groupReferences, isGroupId, isGroupRevision, normalizeGroupDraft} from './group-record.js';

function groupRange(id) {
  return IDBKeyRange.bound([id, 1], [id, Number.MAX_SAFE_INTEGER]);
}

function checkedGroup(record) {
  groupReferences(record);
  return record;
}

function requireId(id) {
  if (!isGroupId(id)) throw new Error('Mã bộ tham chiếu không hợp lệ.');
}

function requireRevision(revision) {
  if (!isGroupRevision(revision)) throw new Error('Số phiên bản không hợp lệ.');
}

async function readGroups(query) {
  const db = await database();
  try {
    return await new Promise((resolve, reject) => {
      const tx = db.transaction('groups', 'readonly');
      const request = query(tx.objectStore('groups'));
      tx.oncomplete = () => resolve(request.result);
      tx.onabort = () => reject(tx.error || new Error('Không đọc được bộ tham chiếu.'));
    });
  } finally { db.close(); }
}

export async function listCaptureGroups() {
  const records = await readGroups(store => store.getAll(undefined, 10001));
  if (records.length > 10000) throw new SourceRetentionError('AUDIT_LIMIT_EXCEEDED');
  const latest = new Map();
  // IndexedDB returns composite keys in ascending order within each group.
  for (const record of records) latest.set(record.id, checkedGroup(record));
  return [...latest.values()].sort((a, b) => b.createdAt.localeCompare(a.createdAt) || a.id.localeCompare(b.id));
}

export async function listGroupRevisions(id) {
  requireId(id);
  const records = await readGroups(store => store.getAll(groupRange(id), 10001));
  if (records.length > 10000) throw new SourceRetentionError('AUDIT_LIMIT_EXCEEDED');
  return records.reverse().map(checkedGroup);
}

export async function loadGroupRevision(id, revision) {
  requireId(id);
  requireRevision(revision);
  const record = await readGroups(store => store.get([id, revision]));
  if (!record) throw new Error('Không tìm thấy phiên bản bộ tham chiếu.');
  return checkedGroup(record);
}

function revisionConflict() {
  const error = new Error('Bộ tham chiếu đã đổi phiên bản. Hãy mở bản mới nhất rồi thử lại.');
  error.code = 'GROUP_REVISION_CONFLICT';
  return error;
}

function verifySources({tx, receive, stop}, sources, commit) {
  const captures = tx.objectStore('captures');
  const resources = tx.objectStore('resources');
  const missing = () => stop(new SourceRetentionError('AUDIT_REF_MISSING'));
  let pending = sources.reduce((total, source) => total + (source.schemaVersion === 2 ? 2 : 1), 0);
  function received() {
    if (--pending === 0) commit();
  }
  for (const source of sources) {
    receive(captures.get(source.ref.captureId), stored => {
      if (!stored || stored.schemaVersion !== source.schemaVersion) return missing();
      const changed = stored.schemaVersion === 2 ? stored.contentHash !== source.ref.contentHash :
        captureSnapshot(stored).text !== source.legacyStamp;
      if (changed) return missing();
      received();
    });
    if (source.schemaVersion === 2) {
      // The preview was verified before opening the transaction. Verify that
      // the content-addressed resource is still present under the write lock.
      receive(resources.get(source.resourceId), stored => {
        if (stored?.mime !== 'image/png' || stored.bytes !== source.pngBytes || stored.blob?.size !== source.pngBytes)
          return missing();
        received();
      });
    }
  }
}

export async function saveGroupRevision(input, expected = null) {
  const draft = normalizeGroupDraft(captureSnapshot(input).value);
  const anchor = captureSnapshot(expected).value;
  if (anchor !== null) {
    requireId(anchor.id);
    requireRevision(anchor.revision);
  }
  const id = anchor?.id ?? crypto.randomUUID();
  const revision = (anchor?.revision ?? 0) + 1;
  requireRevision(revision);
  const sources = new Map();
  const variants = [];
  for (const variant of draft.variants) {
    const {captureId, contentHash} = variant.reference;
    let source = sources.get(captureId);
    if (!source) {
      const checked = await readComparisonSource(captureId, contentHash);
      const viewport = checked.record?.viewport;
      if (!checked.png || !viewport) throw new SourceRetentionError('AUDIT_REF_MISSING');
      source = {
        ref: checked.ref, schemaVersion: checked.record.schemaVersion, legacyStamp: checked.legacyStamp,
        resourceId: checked.record.screenshot.resourceId, pngBytes: checked.png.size,
        viewport: {width: viewport.width, height: viewport.height}
      };
      sources.set(captureId, source);
    }
    if (source.ref.contentHash !== contentHash) throw new SourceRetentionError('AUDIT_REF_MISSING');
    variants.push({...variant, id: variant.id ?? crypto.randomUUID(), viewport: {...source.viewport}});
  }
  const record = checkedGroup({schemaVersion: 1, id, revision, createdAt: new Date().toISOString(),
    label: draft.label, notes: draft.notes, variants});
  const retainedIds = draft.variants.flatMap(variant => variant.id === null ? [] : [variant.id]);
  const db = await database();
  try {
    const saved = await sourceTransaction(db, context => {
      const {tx, receive, done} = context;
      const store = tx.objectStore('groups');
      receive(store.openCursor(groupRange(id), 'prev'), cursor => {
        const current = cursor ? checkedGroup(cursor.value) : null;
        if ((current?.revision ?? null) !== (anchor?.revision ?? null)) { done('conflict'); return; }
        const existingIds = new Set(current?.variants.map(variant => variant.id));
        if (retainedIds.some(variantId => !existingIds.has(variantId))) { done('variant-missing'); return; }
        verifySources(context, [...sources.values()], () => {
          store.add(record);
          done(record);
        });
      });
    });
    if (saved === 'conflict') throw revisionConflict();
    if (saved === 'variant-missing') throw new Error('Một mục không thuộc phiên bản đang chỉnh sửa.');
    return saved;
  } finally { db.close(); }
}

export async function deleteCaptureGroup(id, expectedRevision) {
  requireId(id);
  requireRevision(expectedRevision);
  const db = await database();
  try {
    const result = await sourceTransaction(db, ({tx, receive, done}) => {
      const store = tx.objectStore('groups');
      const range = groupRange(id);
      receive(store.openCursor(range, 'prev'), latest => {
        if (!latest || checkedGroup(latest.value).revision !== expectedRevision) { done('conflict'); return; }
        receive(tx.objectStore('comparisons').openCursor(), function checkReference(cursor) {
          if (cursor) {
            if (cursor.value.groupId === id) { done('in-use'); return; }
            cursor.continue();
            return;
          }
          // Whole-group deletion never reuses an older revision number.
          store.delete(range);
          done('deleted');
        });
      });
    });
    if (result === 'conflict') throw revisionConflict();
    if (result === 'in-use') {
      const error = new Error('Bộ tham chiếu đang được một cặp ảnh sử dụng.');
      error.code = 'GROUP_IN_USE';
      throw error;
    }
  } finally { db.close(); }
}
