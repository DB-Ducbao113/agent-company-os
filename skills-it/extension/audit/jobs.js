import {database} from '../db.js';
import {auditFailure} from './protocol.js';

const UUID=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const HASH=/^[0-9a-f]{64}$/;
const STATES=['queued','running','succeeded','failed','cancelled','interrupted'];
const TERMINAL=new Set(STATES.slice(2));
const TYPES={START_PAGE_ANALYSIS:'job',ANALYSIS_HELLO:'job',COMPLETE_ANALYSIS:'ephemeral',ABORT_ANALYSIS:'ack',CANCEL_JOB:'ack',SAVE_ANALYSIS:'record',SET_ANALYSIS_SITE:'site-policy',DELETE_AUDIT_RECORD:'deleted'};
const JOBLESS=new Set(['SET_ANALYSIS_SITE','SAVE_ANALYSIS','DELETE_AUDIT_RECORD']);
const CONTENT=new Set(['ANALYSIS_HELLO','COMPLETE_ANALYSIS','ABORT_ANALYSIS']);
const TRIGGERS=['initial','mutation','resize','history','pageshow','resume','manual'];
const JOB_KEYS=['id','requestId','kind','state','createdAt','updatedAt','leaseExpiresAt','phase','binding','result','error'];
const BIND_KEYS=['tabId','windowId','documentId','documentSessionId','expectedOrigin','analysisMode','generation','trigger','autoCount','scope'];
const RECEIPT_KEYS=['requestId','type','payloadHash','actorKey','createdAt','expiresAt','jobId','state','result','error'];
const PATCH_KEYS=['state','phase','updatedAt','leaseExpiresAt','documentSessionId','result','error'];
const PUBLIC_JOB=JOB_KEYS.filter(key=>key!=='binding');
const PUBLIC_RECEIPT=RECEIPT_KEYS.filter(key=>!['payloadHash','actorKey'].includes(key));
const encoder=new TextEncoder(), own=(value,key)=>Object.hasOwn(value,key);
const plain=value=>value!==null && typeof value==='object' && (Object.getPrototypeOf(value)===Object.prototype || Object.getPrototypeOf(value)===null);

export class AuditJobError extends Error {
  constructor(code='INTERNAL_ERROR',path) {
    const safe=auditFailure(null,code,path).error;
    super(safe.message);this.name='AuditJobError';this.code=safe.code;this.path=safe.details.path;
  }
}
const fault=(code,path)=>{throw new AuditJobError(code,path);};
const mapped=error=>error instanceof AuditJobError?error:new AuditJobError(error?.name==='QuotaExceededError'?'STORAGE_LIMIT':error?.code==='DB_BLOCKED'?'DB_BLOCKED':'INTERNAL_ERROR');

function clone(input,code='BAD_MESSAGE') {
  let count=0,size=0;const active=new Set();
  const add=n=>{size+=n;if(size>256*1024)fault(code);};
  function walk(value,depth=0) {
    if(++count>50000 || depth>32)fault(code);
    if(value===null || typeof value==='boolean'){add(value===null?4:value?4:5);return value;}
    if(typeof value==='number'){if(!Number.isFinite(value))fault(code);add(JSON.stringify(value).length);return value;}
    if(typeof value==='string'){if(encoder.encode(value).length>64*1024)fault(code);add(encoder.encode(JSON.stringify(value)).length);return value;}
    if(typeof value!=='object'||(!Array.isArray(value)&&!plain(value))||active.has(value)||Object.getOwnPropertySymbols(value).length)fault(code);
    active.add(value);const descriptors=Object.getOwnPropertyDescriptors(value);let out;
    if(Array.isArray(value)){
      if(Object.getPrototypeOf(value)!==Array.prototype || Object.keys(descriptors).length!==value.length+1)fault(code);
      out=[];add(2+Math.max(0,value.length-1));
      for(let i=0;i<value.length;i++){const entry=descriptors[i];if(!entry||!own(entry,'value')||!entry.enumerable)fault(code);out.push(walk(entry.value,depth+1));}
    }else{
      out=Object.create(null);const keys=Object.keys(descriptors);add(2+Math.max(0,keys.length-1));
      for(const key in value)if(!own(value,key))fault(code);
      for(const key of keys){
        const entry=descriptors[key];
        if(['__proto__','prototype','constructor'].includes(key)||!own(entry,'value')||!entry.enumerable)fault(code);
        add(encoder.encode(JSON.stringify(key)).length+1);out[key]=walk(entry.value,depth+1);
      }
    }
    active.delete(value);return out;
  }
  return walk(input);
}
function freeze(value){if(Array.isArray(value)||plain(value)){for(const entry of Object.values(value))freeze(entry);Object.freeze(value);}return value;}
const snapshot=value=>freeze(value);
function closed(value,keys,code){if(!plain(value)||Object.keys(value).length!==keys.length||keys.some(key=>!own(value,key)))fault(code);}
function uuid(value,code){if(typeof value!=='string'||!UUID.test(value))fault(code);}
function hash(value,code){if(typeof value!=='string'||!HASH.test(value))fault(code);}
function integer(value,code,min=0){if(!Number.isSafeInteger(value)||value<min)fault(code);}
function date(value,code){
  if(typeof value!=='string'||!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(value)||!Number.isFinite(Date.parse(value))||new Date(value).toISOString()!==value)fault(code);
  return Date.parse(value);
}
function documentId(value,code){if(typeof value!=='string'||!value.length||value.length>128||/[^\x20-\x7e]/.test(value))fault(code);}
function origin(value,code){
  if(typeof value!=='string')fault(code);
  try {const parsed=new URL(value);if(!['http:','https:'].includes(parsed.protocol)||parsed.origin!==value||parsed.username||parsed.password||!parsed.hostname||parsed.hostname.includes('*'))fault(code);}
  catch(error){if(error instanceof AuditJobError)throw error;fault(code);}
}
function knownCode(value,code){if(typeof value!=='string'||auditFailure(null,value).error.code!==value)fault(code);}
function jobError(value,code){
  if(value===null)return;closed(value,['code','retryable'],code);knownCode(value.code,code);
  if(value.retryable!==auditFailure(null,value.code).error.retryable)fault(code);
}
function safeError(value,code){
  closed(value,['code','message','retryable','details'],code);knownCode(value.code,code);
  if(!plain(value.details)||Object.keys(value.details).some(key=>key!=='path'))fault(code);
  const expected=own(value.details,'path')?auditFailure(null,value.code,value.details.path).error:auditFailure(null,value.code).error;
  if(value.message!==expected.message||value.retryable!==expected.retryable||JSON.stringify(value.details)!==JSON.stringify(expected.details))fault(code);
}
function jobResult(value,code){if(value===null)return;closed(value,['ephemeralAnalysisId','contentHash'],code);uuid(value.ephemeralAnalysisId,code);hash(value.contentHash,code);}
function validateJob(value,code='BAD_MESSAGE',admission=false){
  const job=clone(value,code);closed(job,JOB_KEYS,code);
  uuid(job.id,code);uuid(job.requestId,code);
  if(job.kind!=='page-analysis'||!STATES.includes(job.state))fault(code);
  const created=date(job.createdAt,code),updated=date(job.updatedAt,code),lease=date(job.leaseExpiresAt,code);
  if(updated<created||lease<=created)fault(code);
  closed(job.binding,BIND_KEYS,code);const b=job.binding;
  integer(b.tabId,code);integer(b.windowId,code);documentId(b.documentId,code);if(b.documentSessionId!==null)uuid(b.documentSessionId,code);
  origin(b.expectedOrigin,code);integer(b.generation,code,1);integer(b.autoCount,code);if(!admission&&b.autoCount>10)fault(code);
  closed(b.scope,['mode','regionNodeKey'],code);
  if(b.scope.mode==='page-inventory'){if(b.scope.regionNodeKey!==null)fault(code);}
  else if(b.scope.mode==='selected-region'){if(typeof b.scope.regionNodeKey!=='string'||!/^[A-Za-z0-9_-]{1,96}$/.test(b.scope.regionNodeKey))fault(code);}
  else fault(code);
  if(!['manual','autorun'].includes(b.analysisMode)||!TRIGGERS.includes(b.trigger)||(b.analysisMode==='manual')!==(b.trigger==='manual'))fault(code);
  jobResult(job.result,code);jobError(job.error,code);
  if(job.state==='queued'){
    if(job.phase!=='awaiting-hello'||job.result!==null||job.error!==null)fault(code);
  }else if(job.state==='running'){
    if(!['collecting','validating'].includes(job.phase)||b.documentSessionId===null||job.result!==null||job.error!==null)fault(code);
  }else{
    if(job.phase!=='finished')fault(code);
    if(job.state==='succeeded'?(job.result===null||job.error!==null):(job.result!==null||job.error===null))fault(code);
  }
  return job;
}
function validateReceipt(value,code='BAD_MESSAGE'){
  const receipt=clone(value,code);closed(receipt,RECEIPT_KEYS,code);uuid(receipt.requestId,code);
  if(!own(TYPES,receipt.type))fault(code);hash(receipt.payloadHash,code);
  if(date(receipt.expiresAt,code)-date(receipt.createdAt,code)!==86400000)fault(code);
  if(JOBLESS.has(receipt.type)){if(receipt.jobId!==null||receipt.actorKey!=='ui')fault(code);}
  else{
    uuid(receipt.jobId,code);
    if(CONTENT.has(receipt.type)){
      if(typeof receipt.actorKey!=='string')fault(code);
      const match=/^content:(0|[1-9][0-9]*):(.*)$/.exec(receipt.actorKey);
      if(!match)fault(code);integer(Number(match[1]),code);documentId(match[2],code);
    }else if(receipt.actorKey!=='ui')fault(code);
  }
  if(!['pending','succeeded','failed'].includes(receipt.state))fault(code);
  if(receipt.state==='pending'){if(receipt.result!==null||receipt.error!==null)fault(code);}
  if(receipt.state==='failed'){if(receipt.result!==null||receipt.error===null)fault(code);safeError(receipt.error,code);}
  if(receipt.state==='succeeded'){
    if(receipt.error!==null||!plain(receipt.result)||receipt.result.kind!==TYPES[receipt.type])fault(code);
    const result=receipt.result;
    if(['job','ack'].includes(result.kind)){closed(result,['kind','jobId'],code);uuid(result.jobId,code);if(result.jobId!==receipt.jobId)fault(code);}
    else if(result.kind==='ephemeral'){closed(result,['kind','jobId','ephemeralAnalysisId','contentHash'],code);uuid(result.jobId,code);uuid(result.ephemeralAnalysisId,code);hash(result.contentHash,code);if(result.jobId!==receipt.jobId)fault(code);}
    else if(result.kind==='record'){closed(result,['kind','id','contentHash'],code);uuid(result.id,code);hash(result.contentHash,code);}
    else if(result.kind==='deleted'){closed(result,['kind','id'],code);uuid(result.id,code);}
    else if(result.kind==='site-policy'){closed(result,['kind','origin','enabled'],code);origin(result.origin,code);if(typeof result.enabled!=='boolean')fault(code);}
  }
  return receipt;
}
function association(job,receipt,code='BAD_MESSAGE'){
  if(receipt.jobId!==job.id||JOBLESS.has(receipt.type))fault(code);
  if(CONTENT.has(receipt.type)&&receipt.actorKey!=='content:'+job.binding.tabId+':'+job.binding.documentId)fault(code);
  if(receipt.type==='START_PAGE_ANALYSIS'&&(job.binding.analysisMode!=='manual'||receipt.requestId!==job.requestId))fault(code);
  if(receipt.type==='COMPLETE_ANALYSIS'&&receipt.state==='succeeded'&&(job.state!=='succeeded'||receipt.result.ephemeralAnalysisId!==job.result.ephemeralAnalysisId||receipt.result.contentHash!==job.result.contentHash))fault(code);
}
function sameTuple(left,right){return left.type===right.type&&left.payloadHash===right.payloadHash&&left.actorKey===right.actorKey;}
function receiptMatch(existing,candidate){
  if(!sameTuple(existing,candidate))fault('REQUEST_CONFLICT');
}
function finalization(existing,candidate){
  if(existing.jobId!==candidate.jobId||existing.createdAt!==candidate.createdAt||existing.expiresAt!==candidate.expiresAt)fault('BAD_MESSAGE');
  if(candidate.state==='pending')fault('BAD_MESSAGE');
}
function writeOptions(input={},allowReleased=false){
  if(!plain(input)||Object.getOwnPropertySymbols(input).length)fault('BAD_MESSAGE');
  const descriptors=Object.getOwnPropertyDescriptors(input);
  if(Object.keys(descriptors).some(key=>!['signal',...(allowReleased?['releasedDocuments']:[])].includes(key)||!own(descriptors[key],'value')||!descriptors[key].enumerable))fault('BAD_MESSAGE');
  const signal=descriptors.signal?.value;
  if(signal!==undefined){
    try{if(!(signal instanceof AbortSignal)||typeof signal.aborted!=='boolean')fault('BAD_MESSAGE');}
    catch{fault('BAD_MESSAGE');}
  }
  return {signal,releasedDocuments:allowReleased&&descriptors.releasedDocuments?clone(descriptors.releasedDocuments.value):[]};
}
function transact(mode,operation,signal){
  return new Promise((resolve,reject)=>{
    let db=null,tx=null,result,finished=false,failure=null,settled=false;
    const settle=(error,value)=>{
      if(settled)return;settled=true;
      signal?.removeEventListener('abort',interrupt);
      db?.close();
      if(error)reject(mapped(error));else resolve(snapshot(value));
    };
    const abort=error=>{
      failure=mapped(error);
      if(!tx){settle(failure);return;}
      try{tx.abort();}catch(error){
        // InvalidState means commit has already happened; oncomplete wins.
        if(error?.name!=='InvalidStateError')settle(failure);
      }
    };
    const interrupt=()=>abort(new AuditJobError('JOB_INTERRUPTED'));
    if(signal?.aborted){settle(new AuditJobError('JOB_INTERRUPTED'));return;}
    signal?.addEventListener('abort',interrupt,{once:true});
    database().then(connection=>{
      db=connection;
      if(settled){db.close();return;}
      if(signal?.aborted){settle(new AuditJobError('JOB_INTERRUPTED'));return;}
      try{tx=db.transaction(['jobs','receipts'],mode);}catch(error){settle(error);return;}
      const jobs=tx.objectStore('jobs'),receipts=tx.objectStore('receipts');
      tx.oncomplete=()=>settle(finished?null:new AuditJobError(),result);
      tx.onabort=()=>settle(failure||mapped(tx.error));
      tx.onerror=event=>{failure=failure||mapped(event.target.error||tx.error);};
      const context={
        jobs,receipts,fail:abort,
        done:value=>{result=value;finished=true;},
        write:(store,method,value)=>{if(signal?.aborted)fault('JOB_INTERRUPTED');return store[method](value);},
        read:(request,callback)=>{request.onsuccess=()=>{try{callback(request.result);}catch(error){abort(error);}}}
      };
      try{operation(context);}catch(error){abort(error);}
    },error=>settle(error));
  });
}
function documentKey(binding){return JSON.stringify([binding.tabId,binding.documentId]);}
function admissionGuard(job,all){
  const related=all.map(storedJob).filter(existing=>documentKey(existing.binding)===documentKey(job.binding));
  let generation=0;for(const existing of related)generation=Math.max(generation,existing.binding.generation);
  const latest=related.filter(existing=>existing.binding.generation===generation);
  if(latest.length>1)fault('INTERNAL_ERROR');
  const prior=latest[0],count=prior?prior.binding.autoCount:0;
  if(job.binding.generation!==generation+1)fault('GENERATION_MISMATCH');
  if(job.binding.autoCount>10||job.binding.autoCount!==count+(job.binding.analysisMode==='autorun'?1:0))fault('ANALYSIS_THROTTLED');
  if(related.some(existing=>!TERMINAL.has(existing.state)))fault('ANALYSIS_BUSY');
  if(prior){
    const start=prior.binding.analysisMode==='manual'&&prior.binding.documentSessionId===null?Date.parse(prior.createdAt):Date.parse(prior.leaseExpiresAt)-5000;
    if(Date.parse(job.createdAt)<start+3000)fault('ANALYSIS_THROTTLED');
  }
}
const storedJob=value=>validateJob(value,'INTERNAL_ERROR');
const storedReceipt=value=>validateReceipt(value,'INTERNAL_ERROR');

export async function createAuditJobAndReceipt(inputJob,inputReceipt,options={}){
  const {signal}=writeOptions(options),job=validateJob(inputJob,'BAD_MESSAGE',true),receipt=validateReceipt(inputReceipt);
  if(job.state!=='queued'||job.phase!=='awaiting-hello'||job.updatedAt!==job.createdAt||receipt.state!=='pending'||job.requestId!==receipt.requestId||!['START_PAGE_ANALYSIS','ANALYSIS_HELLO'].includes(receipt.type))fault('BAD_MESSAGE');
  if(Date.parse(job.leaseExpiresAt)-Date.parse(job.createdAt)!==(job.binding.analysisMode==='manual'?10000:5000))fault('BAD_MESSAGE');
  if(job.binding.analysisMode==='manual'?job.binding.documentSessionId!==null:job.binding.documentSessionId===null)fault('BAD_MESSAGE');
  if(receipt.type!==(job.binding.analysisMode==='manual'?'START_PAGE_ANALYSIS':'ANALYSIS_HELLO'))fault('BAD_MESSAGE');
  association(job,receipt);
  return transact('readwrite',c=>c.read(c.receipts.get(receipt.requestId),raw=>{
    if(raw){
      const previous=storedReceipt(raw);receiptMatch(previous,receipt);
      c.read(c.jobs.get(previous.jobId),rawJob=>{
        if(!rawJob)fault('INTERNAL_ERROR');const existing=storedJob(rawJob);association(existing,previous,'INTERNAL_ERROR');
        c.done({outcome:'replayed',job:existing,receipt:previous});
      });return;
    }
    c.read(c.jobs.get(job.id),existing=>{
      if(existing){storedJob(existing);fault('REQUEST_CONFLICT');}
      c.read(c.jobs.getAll(),all=>{admissionGuard(job,all);c.write(c.jobs,'add',job);c.write(c.receipts,'add',receipt);c.done({outcome:'created',job,receipt});});
    });
  }),signal);
}
export async function getAuditJob(id){
  uuid(id,'BAD_MESSAGE');
  return transact('readonly',c=>c.read(c.jobs.get(id),raw=>c.done(raw?storedJob(raw):null)));
}
export async function getAuditReceipt(requestId){
  uuid(requestId,'BAD_MESSAGE');
  return transact('readonly',c=>c.read(c.receipts.get(requestId),raw=>{
    if(!raw){c.done(null);return;}const receipt=storedReceipt(raw);
    if(receipt.jobId===null){c.done(receipt);return;}
    c.read(c.jobs.get(receipt.jobId),rawJob=>{if(!rawJob)fault('INTERNAL_ERROR');association(storedJob(rawJob),receipt,'INTERNAL_ERROR');c.done(receipt);});
  }));
}
function applyPatch(job,patch){
  if(TERMINAL.has(job.state))fault('BAD_MESSAGE');
  if(Date.parse(patch.updatedAt)<Date.parse(job.updatedAt))fault('BAD_MESSAGE');
  const oldSession=job.binding.documentSessionId;
  if(patch.documentSessionId!==oldSession&&!(oldSession===null&&job.state==='queued'&&patch.state==='running'&&patch.documentSessionId!==null))fault('BAD_MESSAGE');
  if(job.state==='queued'){
    if(!['queued','running','failed','cancelled','interrupted'].includes(patch.state))fault('BAD_MESSAGE');
    if(patch.state==='queued'&&patch.phase!=='awaiting-hello'||patch.state==='running'&&patch.phase!=='collecting')fault('BAD_MESSAGE');
  }else{
    if(!['running','succeeded','failed','cancelled','interrupted'].includes(patch.state))fault('BAD_MESSAGE');
    if(patch.state==='running'&&!(job.phase==='collecting'&&patch.phase==='validating'))fault('BAD_MESSAGE');
  }
  if(job.state==='queued'&&patch.state==='running'){
    if(Date.parse(patch.leaseExpiresAt)!==Date.parse(patch.updatedAt)+5000)fault('BAD_MESSAGE');
  }else if(patch.leaseExpiresAt!==job.leaseExpiresAt)fault('BAD_MESSAGE');
  return validateJob({...job,state:patch.state,phase:patch.phase,updatedAt:patch.updatedAt,leaseExpiresAt:patch.leaseExpiresAt,binding:{...job.binding,documentSessionId:patch.documentSessionId},result:patch.result,error:patch.error});
}
export async function transitionAuditJob(jobId,expectedStates,inputPatch,inputReceipt,options={}){
  const {signal}=writeOptions(options);uuid(jobId,'BAD_MESSAGE');
  const states=clone(expectedStates);
  if(!Array.isArray(states)||!states.length||new Set(states).size!==states.length||states.some(state=>!STATES.includes(state)))fault('BAD_MESSAGE');
  const patch=inputPatch===null?null:clone(inputPatch);
  if(patch!==null){closed(patch,PATCH_KEYS,'BAD_MESSAGE');if(!STATES.includes(patch.state))fault('BAD_MESSAGE');date(patch.updatedAt,'BAD_MESSAGE');date(patch.leaseExpiresAt,'BAD_MESSAGE');if(patch.documentSessionId!==null)uuid(patch.documentSessionId,'BAD_MESSAGE');jobResult(patch.result,'BAD_MESSAGE');jobError(patch.error,'BAD_MESSAGE');
    if(patch.state==='queued'?(patch.phase!=='awaiting-hello'||patch.result!==null||patch.error!==null):patch.state==='running'?(!['collecting','validating'].includes(patch.phase)||patch.documentSessionId===null||patch.result!==null||patch.error!==null):(patch.phase!=='finished'||(patch.state==='succeeded'?(patch.result===null||patch.error!==null):(patch.result!==null||patch.error===null))))fault('BAD_MESSAGE');}
  const receipt=inputReceipt===null?null:validateReceipt(inputReceipt);
  if(receipt!==null&&receipt.jobId!==jobId)fault('BAD_MESSAGE');
  if(patch===null&&receipt===null)fault('BAD_MESSAGE');
  return transact('readwrite',c=>{
    const proceed=previous=>c.read(c.jobs.get(jobId),rawJob=>{
      if(!rawJob)fault('JOB_NOT_FOUND');const job=storedJob(rawJob);
      if(previous){association(job,previous,'INTERNAL_ERROR');if(previous.state!=='pending'){c.done({outcome:'replayed',job,receipt:previous});return;}}
      if(!states.includes(job.state)){c.done({outcome:'state-mismatch',job,receipt:null});return;}
      const updated=patch===null?job:applyPatch(job,patch);
      if(receipt){if(previous)finalization(previous,receipt);association(updated,receipt);c.write(c.receipts,'put',receipt);}
      if(patch!==null)c.write(c.jobs,'put',updated);
      c.done({outcome:patch===null?'receipt-only':'updated',job:updated,receipt});
    });
    if(receipt)c.read(c.receipts.get(receipt.requestId),raw=>{
      const previous=raw?storedReceipt(raw):null;
      if(previous){receiptMatch(previous,receipt);if(previous.jobId!==jobId)fault('REQUEST_CONFLICT');}
      proceed(previous);
    });
    else proceed(null);
  },signal);
}
export async function commitAuditReceipt(inputReceipt,expectedState,options={}){
  const {signal}=writeOptions(options),receipt=validateReceipt(inputReceipt);
  if(receipt.jobId!==null||!JOBLESS.has(receipt.type)||!['missing','pending'].includes(expectedState))fault('BAD_MESSAGE');
  return transact('readwrite',c=>c.read(c.receipts.get(receipt.requestId),raw=>{
    const previous=raw?storedReceipt(raw):null;
    if(previous){
      receiptMatch(previous,receipt);
      if(previous.jobId!==null)fault('REQUEST_CONFLICT');
      if(previous.state!=='pending'){c.done({outcome:'replayed',receipt:previous});return;}
    }
    if((previous?'pending':'missing')!==expectedState){c.done({outcome:'state-mismatch',receipt:null});return;}
    if(previous)finalization(previous,receipt);
    c.write(c.receipts,'put',receipt);c.done({outcome:previous?'updated':'created',receipt});
  }),signal);
}
export async function listAuditJobs(input={}){
  const options=clone(input);
  if(!plain(options)||Object.keys(options).some(key=>!['cursor','limit'].includes(key)))fault('BAD_MESSAGE');
  if(own(options,'cursor'))uuid(options.cursor,'BAD_MESSAGE');
  const limit=own(options,'limit')?options.limit:100;integer(limit,'BAD_MESSAGE',1);if(limit>100)fault('BAD_MESSAGE');
  return transact('readonly',c=>{
    const request=c.jobs.openCursor(own(options,'cursor')?IDBKeyRange.lowerBound(options.cursor,true):null),items=[];
    request.onsuccess=()=>{
      try{
        const cursor=request.result;
        if(!cursor){c.done({items,cursor:null});return;}
        const job=storedJob(cursor.value);
        if(items.length===limit){c.done({items,cursor:items[items.length-1].id});return;}
        items.push(job);cursor.continue();
      }catch(error){c.fail(error);}
    };
  });
}
export function publicAuditJob(input){
  const job=validateJob(input),out=Object.create(null);for(const key of PUBLIC_JOB)out[key]=job[key];return snapshot(out);
}
export function publicAuditReceipt(input){
  const receipt=validateReceipt(input),out=Object.create(null);for(const key of PUBLIC_RECEIPT)out[key]=receipt[key];return snapshot(out);
}
export async function pruneAuditReceipts(now,options={}){
  const cutoff=date(now,'BAD_MESSAGE'),{signal,releasedDocuments}=writeOptions(options,true);
  if(!Array.isArray(releasedDocuments))fault('BAD_MESSAGE');
  const released=new Set();
  for(const entry of releasedDocuments){closed(entry,['tabId','documentId'],'BAD_MESSAGE');integer(entry.tabId,'BAD_MESSAGE');documentId(entry.documentId,'BAD_MESSAGE');released.add(documentKey(entry));}
  return transact('readwrite',c=>{
    let jobs,receipts;
    const finish=()=>{
      if(!jobs||!receipts)return;
      const byId=new Map(jobs.map(raw=>{const job=storedJob(raw);return[job.id,job];}));
      const all=receipts.map(raw=>storedReceipt(raw)),groups=new Map(),latest=new Map(),deletedReceiptIds=[],deletedJobIds=[];
      for(const job of byId.values()){
        const key=documentKey(job.binding),current=latest.get(key);
        if(!current||current.binding.generation<job.binding.generation)latest.set(key,job);
        else if(current.binding.generation===job.binding.generation&&current.id!==job.id)fault('INTERNAL_ERROR');
      }
      const pinned=new Set([...latest.entries()].filter(([key])=>!released.has(key)).map(([,job])=>job.id));
      for(const receipt of all){
        if(receipt.jobId!==null){
          const job=byId.get(receipt.jobId);if(!job)fault('INTERNAL_ERROR');association(job,receipt,'INTERNAL_ERROR');
          const list=groups.get(job.id)||[];list.push(receipt);groups.set(job.id,list);
        }
      }
      for(const receipt of all){
        const job=receipt.jobId===null?null:byId.get(receipt.jobId);
        const anchor=job&&pinned.has(job.id)&&receipt.requestId===job.requestId;
        if(Date.parse(receipt.expiresAt)<=cutoff&&!anchor&&(!job||TERMINAL.has(job.state))){c.write(c.receipts,'delete',receipt.requestId);deletedReceiptIds.push(receipt.requestId);}
      }
      for(const [id,job] of byId){
        const refs=groups.get(id);
        if(TERMINAL.has(job.state)&&!pinned.has(id)&&refs?.length&&refs.every(receipt=>Date.parse(receipt.expiresAt)<=cutoff)){c.write(c.jobs,'delete',id);deletedJobIds.push(id);}
      }
      c.done({deletedReceiptIds:deletedReceiptIds.sort(),deletedJobIds:deletedJobIds.sort()});
    };
    c.read(c.jobs.getAll(),value=>{jobs=value;finish();});c.read(c.receipts.getAll(),value=>{receipts=value;finish();});
  },signal);
}
