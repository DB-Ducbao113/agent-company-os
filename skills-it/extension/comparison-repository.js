import {database,getCapture} from './db.js';
import {normalizeLegacyCapture} from './audit/legacy-capture.js';
import {captureSnapshot,sourceTransaction,SourceRetentionError} from './audit/source-retention.js';
import {readResource} from './audit/resource-repository.js';
import {publicCaptureV2,verifyCaptureV2} from './capture-v2.js';
import {COMPARISON_RECIPE,comparisonHash,comparisonPreflight,comparisonRefs,verifyComparison} from './comparison-record.js';
import {groupComparisonVariant} from './group-record.js';

async function readonly(storeName,read) {
  const db=await database();
  try {
    return await new Promise((resolve,reject)=>{
      const transaction=db.transaction(storeName,'readonly');
      transaction.onabort=()=>reject(transaction.error||new Error('Không đọc được dữ liệu so sánh.'));
      read(transaction.objectStore(storeName),resolve,reject);
    });
  } finally {db.close();}
}

export function listComparisonCaptures() {
  return readonly('captures',(store,done)=>{
    const rows=[];
    const request=store.openCursor();
    request.onsuccess=()=>{
      const cursor=request.result;
      if(!cursor) {
        rows.sort((a,b)=>String(b.createdAt??'').localeCompare(String(a.createdAt??''))||a.id.localeCompare(b.id));
        done(rows);
        return;
      }
      const {id,title,url,viewport,schemaVersion,createdAt}=cursor.value;
      let source=null;
      try {
        const parsed=new URL(url);
        if(['http:','https:'].includes(parsed.protocol))source=parsed.origin+parsed.pathname;
      } catch { /* Older records may lack a portable URL. */ }
      rows.push({id,title,url:source,viewport,schemaVersion,createdAt});
      cursor.continue();
    };
  });
}

export function listComparisons({groupId,groupRevision,variantId}={}) {
  return readonly('comparisons',(store,done)=>{
    const rows=[];
    const request=store.openCursor();
    request.onsuccess=()=>{
      if(!request.result) {
        rows.sort((a,b)=>b.createdAt.localeCompare(a.createdAt)||a.id.localeCompare(b.id));
        done(rows);
        return;
      }
      const {value}=request.result;
      if(groupId===undefined||(value.groupId===groupId&&value.groupRevision===groupRevision&&
        (variantId===undefined||value.variantId===variantId))) {
        try {comparisonRefs(value);rows.push(value);} catch { /* Keep unknown rows outside the current list. */ }
      }
      request.result.continue();
    };
  });
}

export async function readComparisonSource(captureId,expectedHash) {
  const unavailable=reason=>({record:null,ref:null,size:null,png:null,reasons:[reason]});
  if(typeof captureId!=='string'||!captureId)return unavailable('capture-missing');
  const raw=await getCapture(captureId);
  if(!raw)return unavailable('capture-missing');
  if(![1,2].includes(raw.schemaVersion))return unavailable('schema-unsupported');
  let record,contentHash,legacyStamp,legacyResources;
  try {
    if(raw.schemaVersion===2) {
      record=publicCaptureV2(await verifyCaptureV2(raw));
      contentHash=record.contentHash;
    } else {
      legacyStamp=captureSnapshot(raw).text;
      const legacy=await normalizeLegacyCapture(raw);
      ({record,contentHash,resources:legacyResources}=legacy);
    }
  } catch(error) {
    return unavailable(error.path?.startsWith('/screenshot')?'image-decode-failed':'hash-mismatch');
  }
  if(expectedHash&&expectedHash!==contentHash)return unavailable('hash-mismatch');
  const source={record,ref:{captureId,contentHash},size:null,png:null,reasons:[],legacyStamp};
  const shot=record.screenshot;
  if(!shot?.resourceId)return source;
  let resource;
  try {
    resource=raw.schemaVersion===2?await readResource(shot.resourceId):
      legacyResources.find(item=>item.id===shot.resourceId);
  } catch(error) {
    source.reasons.push(error.code==='HASH_MISMATCH'?'hash-mismatch':'image-decode-failed');
    return source;
  }
  if(!resource){source.reasons.push('screenshot-missing');return source;}
  let bitmap;
  try {
    if(resource.mime!=='image/png')throw new Error('PNG required');
    bitmap=await createImageBitmap(resource.blob);
    if(bitmap.width!==shot.cropBitmapWidth||bitmap.height!==shot.cropBitmapHeight)throw new Error('PNG dimensions changed');
    source.size={width:bitmap.width,height:bitmap.height};
    source.png=resource.blob;
  } catch {source.reasons.push('image-decode-failed');}
  finally {bitmap?.close();}
  return source;
}

export async function prepareComparison(referenceId,candidateId,stateConfirmed,refs) {
  if(referenceId===candidateId)throw new Error('Chọn hai bản chụp khác nhau.');
  const [reference,candidate]=await Promise.all([
    readComparisonSource(referenceId,refs?.reference?.contentHash),
    readComparisonSource(candidateId,refs?.candidate?.contentHash)
  ]);
  return {reference,candidate,...comparisonPreflight(reference,candidate,stateConfirmed)};
}

export async function saveComparison(referenceRef,candidateRef,stateConfirmed,
  {groupId=null,groupRevision=null,variantId=null}={}) {
  if(typeof stateConfirmed!=='boolean')throw new Error('Trạng thái xác nhận không hợp lệ.');
  const {reference,candidate,status,reasons}=await prepareComparison(referenceRef.captureId,candidateRef.captureId,
    stateConfirmed,{reference:referenceRef,candidate:candidateRef});
  if(status==='invalid'||!reference.ref||!candidate.ref)throw new Error('Nguồn ảnh không hợp lệ. Hãy kiểm tra hoặc chụp lại.');
  const record={schemaVersion:1,id:crypto.randomUUID(),createdAt:new Date().toISOString(),
    reference:reference.ref,candidate:candidate.ref,status,reasons,stateConfirmed,recipe:{...COMPARISON_RECIPE},
    groupId,groupRevision,variantId};
  record.contentHash=await comparisonHash(record);
  comparisonRefs(record);
  const db=await database();
  try {
    const result=await sourceTransaction(db,({tx,receive,done,stop})=>{
      const captures=tx.objectStore('captures');
      const resources=tx.objectStore('resources');
      let outstanding=0;
      const changed=()=>stop(new SourceRetentionError('AUDIT_REF_MISSING'));
      function finish() {
        if(--outstanding!==0)return;
        tx.objectStore('comparisons').add(record);
        done();
      }
      if(groupId!==null) {
        outstanding++;
        receive(tx.objectStore('groups').get([groupId,groupRevision]),group=>{
          try { groupComparisonVariant(group,record); }
          catch { done('group-mismatch'); return; }
          finish();
        });
      }
      for(const source of [reference,candidate]) {
        outstanding++;
        receive(captures.get(source.ref.captureId),live=>{
          if(!live||live.schemaVersion!==source.record.schemaVersion||
            (live.schemaVersion===2?live.contentHash!==source.ref.contentHash:captureSnapshot(live).text!==source.legacyStamp))
            return changed();
          finish();
        });
        if(source.record.schemaVersion===2) {
          outstanding++;
          receive(resources.get(source.record.screenshot.resourceId),live=>{
            if(!live||live.mime!=='image/png'||live.bytes!==source.png.size||live.blob?.size!==source.png.size)
              return changed();
            finish();
          });
        }
      }
    });
    if(result==='group-mismatch')throw new Error('Ảnh gốc không khớp mục trong phiên bản bộ tham chiếu.');
  } catch(error) {
    if(error.code==='AUDIT_REF_MISSING')throw new Error('Bản chụp đã thay đổi. Hãy chọn lại hai bản chụp.');
    throw error;
  } finally {db.close();}
  return record;
}

export async function loadComparison(id) {
  const record=await readonly('comparisons',(store,done)=>{
    const request=store.get(id);
    request.onsuccess=()=>done(request.result);
  });
  if(!record)throw new Error('Không tìm thấy cặp so sánh đã lưu.');
  await verifyComparison(record);
  if(record.groupId!==null) {
    const group=await readonly('groups',(store,done)=>{
      const request=store.get([record.groupId,record.groupRevision]);
      request.onsuccess=()=>done(request.result);
    });
    groupComparisonVariant(group,record);
  }
  const checked=await prepareComparison(record.reference.captureId,record.candidate.captureId,record.stateConfirmed,record);
  return {...checked,comparison:record,
    status:checked.status==='invalid'?'invalid':record.status==='reference-only'?'reference-only':checked.status,
    reasons:[...new Set([...record.reasons,...checked.reasons])].sort()};
}
