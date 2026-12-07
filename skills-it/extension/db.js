import {normalizeLegacyCapture} from './audit/legacy-capture.js';
import {captureV2Links, publicCaptureV2, verifyCaptureV2} from './capture-v2.js';
import {verifyStoredResource} from './audit/resource-repository.js';
import {captureSnapshot, sourceId, retentionKeep, sourceTransaction, scanSources,
  pruneSources, sourceError, SourceRetentionError} from './audit/source-retention.js';

const NAME = 'rebuild-lens-v1';
const VERSION = 3;
const SCHEMA = {
  captures: {keyPath:'id', indexes:{createdAt:'createdAt'}},
  resources: {keyPath:'id', indexes:{}},
  comparisons: {keyPath:'id', indexes:{}},
  reviews: {keyPath:'id', indexes:{comparisonId:'comparisonId'}},
  jobs: {keyPath:'id', indexes:{}},
  receipts: {keyPath:'requestId', indexes:{}},
  uiDrafts: {keyPath:'id', indexes:{}},
  attachments: {keyPath:'id', indexes:{}},
  groups: {keyPath:['id','revision'], indexes:{}},
  analyses: {keyPath:'id', indexes:{createdAt:'createdAt',derivedFromId:'derivedFromId'}},
  observations: {keyPath:'id', indexes:{createdAt:'createdAt',analysisId:'analysisRef.id'}},
  motionAssessments: {keyPath:'id', indexes:{createdAt:'createdAt',referenceSessionId:'referenceSessionRef.id',candidateSessionId:'candidateSessionRef.id',supersedesId:'supersedesId'}}
};

export class DatabaseError extends Error {
  constructor(code, message, cause) {
    super(message);
    this.name = 'DatabaseError';
    this.code = code;
    if (cause) this.cause = cause;
  }
}
const mismatch = () => new DatabaseError('DB_SCHEMA_MISMATCH','Cấu trúc database không tương thích. Giữ dữ liệu và mở lại bằng phiên bản extension phù hợp.');
const sameKey = (left,right) => JSON.stringify(left) === JSON.stringify(right);

function inspectSchema(db, tx, allowMissing) {
  for (const name of db.objectStoreNames) if (!Object.hasOwn(SCHEMA,name)) throw mismatch();
  for (const [name, expected] of Object.entries(SCHEMA)) {
    if (!db.objectStoreNames.contains(name)) {
      if (!allowMissing) throw mismatch();
      continue;
    }
    const store = tx.objectStore(name);
    if (!sameKey(store.keyPath,expected.keyPath) || store.autoIncrement) throw mismatch();
    for (const indexName of store.indexNames) {
      if (!Object.hasOwn(expected.indexes,indexName)) throw mismatch();
      const index = store.index(indexName);
      if (!sameKey(index.keyPath,expected.indexes[indexName]) || index.unique || index.multiEntry) throw mismatch();
    }
    if (!allowMissing) for (const indexName of Object.keys(expected.indexes)) {
      if (!store.indexNames.contains(indexName)) throw mismatch();
    }
  }
}

export async function database() {
  return new Promise((resolve,reject) => {
    let settled = false, upgradeError = null;
    const fail = error => { if (!settled) { settled = true; reject(error); } };
    let request;
    try { request = indexedDB.open(NAME,VERSION); }
    catch (error) { fail(new DatabaseError('DB_OPEN_FAILED','Không mở được database local.',error)); return; }
    request.onblocked = () => fail(new DatabaseError('DB_BLOCKED','Tab khác đang giữ database cũ. Đóng hoặc tải lại tab extension đó rồi thử lại.'));
    request.onupgradeneeded = () => {
      const db = request.result, tx = request.transaction;
      // A blocked open cannot be cancelled. Abort a late upgrade after rejecting.
      if (settled) { tx.abort(); return; }
      try {
        inspectSchema(db,tx,true);
        for (const [name, expected] of Object.entries(SCHEMA)) {
          const store = db.objectStoreNames.contains(name) ? tx.objectStore(name) : db.createObjectStore(name,{keyPath:expected.keyPath});
          for (const [indexName,keyPath] of Object.entries(expected.indexes)) {
            if (!store.indexNames.contains(indexName)) store.createIndex(indexName,keyPath,{unique:false});
          }
        }
        inspectSchema(db,tx,false);
      } catch (error) { upgradeError = error; tx.abort(); }
    };
    request.onerror = () => fail(upgradeError || new DatabaseError(
      request.error?.name === 'VersionError' ? 'DB_VERSION_UNSUPPORTED' : 'DB_OPEN_FAILED',
      request.error?.name === 'VersionError' ? 'Database được tạo bởi phiên bản mới hơn. Không reset dữ liệu; hãy dùng extension tương thích.' : 'Không mở được database local.',
      request.error
    ));
    request.onsuccess = () => {
      const db = request.result;
      if (settled) { db.close(); return; }
      db.onversionchange = () => db.close();
      try {
        const tx = db.transaction([...db.objectStoreNames],'readonly');
        inspectSchema(db,tx,false);
      } catch (error) { db.close(); fail(error); return; }
      settled = true;
      resolve(db);
    };
  });
}

function transactionResult(db,mode,action) {
  return new Promise((resolve,reject) => {
    const tx = db.transaction('captures',mode);
    let result, failure;
    tx.oncomplete = () => resolve(result);
    tx.onabort = () => reject(failure || tx.error || new DatabaseError('DB_TRANSACTION_FAILED','Transaction database bị hủy.'));
    tx.onerror = () => { failure = tx.error; };
    try { action(tx.objectStore('captures'), value => { result = value; }); }
    catch (error) { failure = error; tx.abort(); }
  });
}

async function sourceDatabase() {
  try { return await database(); }
  catch (error) { throw sourceError(error); }
}

export async function putCapture(capture) {
  const snapshot = captureSnapshot(capture), record = snapshot.value;
  if (!record || Array.isArray(record) || typeof record !== 'object') throw new SourceRetentionError('BAD_MESSAGE');
  sourceId(record.id);
  if (record.schemaVersion !== 1) throw new SourceRetentionError('AUDIT_UNSUPPORTED_SCHEMA');
  if (record.derivedFromId != null) throw new SourceRetentionError('BAD_MESSAGE');
  if (record.createdAt != null && (typeof record.createdAt !== 'string' || !Number.isFinite(Date.parse(record.createdAt)))) throw new SourceRetentionError('BAD_MESSAGE');
  const db = await sourceDatabase();
  try {
    await sourceTransaction(db,context => {
      const store = context.tx.objectStore('captures');
      context.receive(store.get(record.id), existing => {
        if (existing === undefined) { store.add(record); return; }
        if (captureSnapshot(existing).text === snapshot.text) return;
        if(existing.schemaVersion===2)throw new SourceRetentionError('CAPTURE_IN_USE');
        scanSources(context, graph => {
          if (graph.pinnedCaptures.has(record.id)) throw new SourceRetentionError('CAPTURE_IN_USE');
          store.put(record);
        });
      });
    });
  } finally { db.close(); }
  await chrome.storage.local.set({latestCaptureId:record.id});
}
export async function getCapture(id) {
  const explicit=Boolean(id);
  if (!explicit) id = (await chrome.storage.local.get('latestCaptureId').catch(()=>({}))).latestCaptureId;
  const db = await database();
  try {
    return await transactionResult(db,'readonly',(store,done) => {
      if(explicit) {
        const request=store.get(id);
        request.onsuccess=()=>done(request.result||null);
        return;
      }
      const latest=store.index('createdAt').openCursor(null,'prev');
      latest.onsuccess=()=>{
        if(latest.result)done(latest.result.value);
        else if(id) {
          const fallback=store.get(id);
          fallback.onsuccess=()=>done(fallback.result||null);
        } else done(null);
      };
    });
  } finally { db.close(); }
}
export async function getCaptureView(id) {
  const capture = await getCapture(id);
  if(!capture)return null;
  if(capture.schemaVersion===2)return publicCaptureV2(await verifyCaptureV2(capture));
  return normalizeLegacyCapture(capture);
}
export async function readCaptureBundle(id) {
  const found=await getCapture(id);
  if(!found)return null;
  if(found.schemaVersion===1)return {record:found};
  const db=await database();
  let bundle;
  try {
    bundle=await new Promise((resolve,reject)=>{
      const tx=db.transaction(['captures','resources','attachments'],'readonly');
      const resources=new Map();
      let record,attachment,attachmentRow;
      const captures=tx.objectStore('captures');
      const resourceStore=tx.objectStore('resources');
      const query=captures.get(found.id);
      tx.onabort=()=>reject(tx.error||new Error('Không đọc được bản chụp.'));
      tx.oncomplete=()=>resolve(record?{record,resources,attachment,attachmentRow}:null);
      query.onsuccess=()=>{
        record=query.result;
        if(!record)return;
        let links;
        try {links=captureV2Links(record);}
        catch(error){reject(error);tx.abort();return;}
        for(const resourceId of links.keys()) {
          const request=resourceStore.get(resourceId);
          request.onsuccess=()=>resources.set(resourceId,request.result);
        }
        const cursor=tx.objectStore('attachments').openCursor();
        cursor.onsuccess=()=>{
          if(cursor.result) {
            const item=cursor.result.value;
            if(item.captureId===record.id&&item.kind==='mhtml'&&
              (!attachment||item.createdAt>=attachment.createdAt))attachment=item;
            cursor.result.continue();
          } else if(attachment) {
            const request=resourceStore.get(attachment.resourceId);
            request.onsuccess=()=>{attachmentRow=request.result;};
          }
        };
      };
    });
  } finally {db.close();}
  if(!bundle)return null;
  await verifyCaptureV2(bundle.record);
  for(const [resourceId,link] of captureV2Links(bundle.record)) {
    const resource=await verifyStoredResource(bundle.resources.get(resourceId),resourceId);
    if(resource.mime!==link.mime||(link.bytes!==null&&resource.bytes!==link.bytes))
      throw new Error('Tài nguyên Capture v2 không khớp với bản chụp.');
  }
  let attachment=null;
  if(bundle.attachment) {
    const archive=await verifyStoredResource(bundle.attachmentRow,bundle.attachment.resourceId).catch(()=>null);
    if(archive?.mime==='multipart/related')attachment={...archive,createdAt:bundle.attachment.createdAt};
  }
  return {record:bundle.record,resources:bundle.resources,attachment};
}
export async function pruneCaptures(keep=5) {
  retentionKeep(keep);
  const db = await sourceDatabase();
  try {
    return await sourceTransaction(db, context => scanSources(context, graph => pruneSources(context, graph, 'captures', keep)));
  } finally { db.close(); }
}

export async function prunePageAnalyses(keep=10) {
  retentionKeep(keep);
  const db = await sourceDatabase();
  try {
    return await sourceTransaction(db, context => scanSources(context, graph => pruneSources(context, graph, 'analyses', keep)));
  } finally { db.close(); }
}

async function deleteSource(kind, id) {
  sourceId(id, kind === 'analyses');
  const db = await sourceDatabase();
  try {
    return await sourceTransaction(db, context => {
      const store = context.tx.objectStore(kind);
      context.receive(store.getKey(id), key => {
        if (key === undefined) { context.done(false); return; }
        scanSources(context, graph => {
          const pinned = kind === 'captures' ? graph.pinnedCaptures : graph.pinnedAnalyses;
          if (pinned.has(id)) throw new SourceRetentionError(kind === 'captures' ? 'CAPTURE_IN_USE' : 'AUDIT_IN_USE');
          store.delete(id); context.done(true);
        });
      });
    });
  } finally { db.close(); }
}
export async function deleteCapture(id) { return deleteSource('captures', id); }
export async function deletePageAnalysis(id) { return deleteSource('analyses', id); }
