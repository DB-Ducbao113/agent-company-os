import {auditFailure,validateAuditRequest,authorizeAuditType} from './protocol.js';
import {projectPageAnalysis,validatePageAnalysis,hashPageAnalysis,canonicalJSON} from './page-analysis.js';

const UUID=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const HASH=/^[0-9a-f]{64}$/;
const TERMINAL=new Set(['succeeded','failed','cancelled','interrupted']);
const ACTIVE=['queued','running'];
const INFRA=5000,DAY=86400000;
const noop=()=>{};
const own=(value,key)=>Object.hasOwn(value,key);
const plain=value=>value!==null&&typeof value==='object'&&(Object.getPrototypeOf(value)===Object.prototype||Object.getPrototypeOf(value)===null);
const freeze=value=>{if(value&&typeof value==='object'){for(const entry of Object.values(value))freeze(entry);Object.freeze(value);}return value;};
const identity=b=>({tabId:b.tabId,windowId:b.windowId,documentId:b.documentId,expectedOrigin:b.expectedOrigin});
const documentKey=b=>JSON.stringify([b.tabId,b.documentId]);
const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const scopeEqual=(a,b)=>a?.mode===b?.mode&&a?.regionNodeKey===b?.regionNodeKey;
const refOf=job=>({jobId:job.id,ephemeralAnalysisId:job.result.ephemeralAnalysisId,contentHash:job.result.contentHash});
const sameRef=(a,b)=>a.jobId===b.jobId&&a.ephemeralAnalysisId===b.ephemeralAnalysisId&&a.contentHash===b.contentHash;

export class AuditControlError extends Error {
  constructor(code='INTERNAL_ERROR',path){
    const error=auditFailure(null,code,path).error;
    super(error.message);this.name='AuditControlError';this.code=error.code;this.path=error.details.path;
  }
}
const fault=(code,path)=>{throw new AuditControlError(code,path);};
function mapped(error){
  let code,path;
  try{
    if(error!==null&&(typeof error==='object'||typeof error==='function')){
      const field=Object.getOwnPropertyDescriptor(error,'code');
      if(field&&own(field,'value')&&typeof field.value==='string')code=field.value;
      const location=Object.getOwnPropertyDescriptor(error,'path');
      if(location&&own(location,'value')&&typeof location.value==='string')path=location.value.slice(0,2048);
    }
  }catch{}
  return new AuditControlError(code||'INTERNAL_ERROR',path);
}
function fields(value,required,optional=[]){
  if(!plain(value)||Object.getOwnPropertySymbols(value).length)fault('BAD_MESSAGE');
  const entries=Object.getOwnPropertyDescriptors(value);
  if(required.some(key=>!own(entries,key))||Object.keys(entries).some(key=>![...required,...optional].includes(key)||!own(entries[key],'value')||!entries[key].enumerable))fault('BAD_MESSAGE');
  return Object.fromEntries(Object.keys(entries).map(key=>[key,entries[key].value]));
}
function context(input,type){
  const root=fields(input,['request','actor','fingerprint']);
  if(typeof root.fingerprint!=='string'||!HASH.test(root.fingerprint))fault('BAD_MESSAGE');
  const validation=validateAuditRequest(root.request);
  if(!validation.ok)fault(validation.error.code,validation.error.details.path);
  if(validation.request.type!==type)fault('BAD_MESSAGE');
  const shape=Object.getOwnPropertyDescriptor(root.actor??{},'kind');
  const actor=fields(root.actor,shape?.value==='ui'?['kind','page','actorKey']:['kind','tabId','windowId','documentId','origin','actorKey']);
  const denied=authorizeAuditType(type,actor);if(denied)fault(denied.code);
  return freeze({request:validation.request,actor,fingerprint:root.fingerprint});
}
function methods(owner,names,required=true){
  if(!owner){if(required)fault('OPERATION_NOT_READY');return null;}
  const out=Object.create(null);
  for(const name of names){if(typeof owner[name]!=='function'){if(required)fault('OPERATION_NOT_READY');return null;}out[name]=owner[name].bind(owner);}
  return Object.freeze(out);
}
function receiptFor(ctx,job,at){
  return {requestId:ctx.request.requestId,type:ctx.request.type,payloadHash:ctx.fingerprint,actorKey:ctx.actor.actorKey,
    createdAt:new Date(at).toISOString(),expiresAt:new Date(at+DAY).toISOString(),jobId:job.id,state:'pending',result:null,error:null};
}
const succeeded=(receipt,result)=>({...receipt,state:'succeeded',result,error:null});
const failed=(receipt,code)=>({...receipt,state:'failed',result:null,error:auditFailure(null,code).error});
function tuple(receipt,ctx){
  if(receipt.type!==ctx.request.type||receipt.payloadHash!==ctx.fingerprint||receipt.actorKey!==ctx.actor.actorKey)fault('REQUEST_CONFLICT');
}
function patch(job,state,at,options={}){
  return {state,phase:state==='running'?'collecting':state==='queued'?'awaiting-hello':'finished',
    updatedAt:new Date(Math.max(at,Date.parse(job.updatedAt))).toISOString(),leaseExpiresAt:job.leaseExpiresAt,
    documentSessionId:job.binding.documentSessionId,result:null,error:TERMINAL.has(state)&&state!=='succeeded'?{code:'JOB_INTERRUPTED',retryable:false}:null,...options};
}
function safeRef(input){
  try{
    const value=fields(input,['jobId','ephemeralAnalysisId','contentHash']);
    if(typeof value.jobId!=='string'||typeof value.ephemeralAnalysisId!=='string'||typeof value.contentHash!=='string'||!UUID.test(value.jobId)||!UUID.test(value.ephemeralAnalysisId)||!HASH.test(value.contentHash))fault('INTERNAL_ERROR');
    return freeze(value);
  }catch{fault('INTERNAL_ERROR');}
}

/* An epoch races every wait, including time spent waiting for a queue. The
   original uncancellable promise is observed but never resumes the operation. */
function makeEpoch({now,timers,disposed,onClose},deadline,allowDisposed=false){
  const controller=new AbortController();let timer=null,closed=false,ended=false,reason=null,job=null,dirty=false,receipt=null,staged=null;
  let rejectFence,resolveSettled;
  const settled=new Promise(resolve=>{resolveSettled=resolve;});
  const fence=new Promise((_,reject)=>{rejectFence=reject;});fence.catch(noop);
  const invalidate=code=>{
    if(closed||ended)return;closed=true;reason=new AuditControlError(code);
    controller.abort();rejectFence(reason);
  };
  const check=()=>{
    if(!allowDisposed&&disposed())invalidate('JOB_INTERRUPTED');
    if(!closed&&now()>=deadline)invalidate('JOB_INTERRUPTED');
    if(closed)throw reason;
    if(ended)fault('JOB_INTERRUPTED');
  };
  const setDeadline=value=>{
    if(closed||ended)fault('JOB_INTERRUPTED');
    deadline=value;
    if(timer!==null)timers.clearTimeout(timer);
    timer=timers.setTimeout(()=>invalidate('JOB_INTERRUPTED'),Math.max(0,deadline-now()));
  };
  const api={
    signal:controller.signal,cleanup:allowDisposed,settled,
    get job(){return job;},get dirty(){return dirty;},get receipt(){return receipt;},get staged(){return staged;},
    get closed(){return closed;},
    check,invalidate,setDeadline,
    bind(value,write=false,pending=null){job=value;dirty=dirty||write;if(pending)receipt=pending;},
    stage(value){staged=value;dirty=true;},
    markDirty(){dirty=true;},
    async call(thunk,onLate){
      check();let accepted=false,hasValue=false,value,lateCalled=false;
      const late=()=>{if(onLate&&!accepted&&hasValue&&!lateCalled){lateCalled=true;Promise.resolve().then(()=>onLate(value)).catch(noop);}};
      const pending=Promise.resolve().then(()=>{check();return thunk(controller.signal);});
      pending.then(result=>{value=result;hasValue=true;if(closed)late();},noop);
      pending.catch(noop);
      try{const result=await Promise.race([pending,fence]);check();accepted=true;return result;}
      catch(error){if(closed)late();throw mapped(error);}
    },
    async run(thunk){
      check();const pending=Promise.resolve().then(()=>{check();return thunk();});pending.catch(noop);
      const value=await Promise.race([pending,fence]);check();return value;
    },
    finish(){if(ended)return;ended=true;if(timer!==null)timers.clearTimeout(timer);onClose(api);resolveSettled();}
  };
  setDeadline(deadline);return api;
}

export function createAuditController(dependencies){
  const dep=fields(dependencies,['jobs','session','sourceGuard','siteAuthority'],['deliverManualGrantToBootstrap','analysisFactory','resultSink','now','uuid','timers']);
  const jobs=methods(dep.jobs,['createAuditJobAndReceipt','getAuditJob','getAuditReceipt','listAuditJobs','transitionAuditJob','publicAuditJob','publicAuditReceipt','pruneAuditReceipts']);
  const session=methods(dep.session,['initialize','listOwn','put','removeExact']);
  const source=methods(dep.sourceGuard,['resolveSelection','assertBinding']);
  const site=methods(dep.siteAuthority,['isAllowed']);
  const factory=methods(dep.analysisFactory,['prepare'],false);
  const sink=methods(dep.resultSink,['stage','peek','publish','discardExact','listPending'],false);
  const delivery=typeof dep.deliverManualGrantToBootstrap==='function'?dep.deliverManualGrantToBootstrap:null;
  const clock=dep.now||Date.now,random=dep.uuid||(()=>crypto.randomUUID()),timerOwner=dep.timers||globalThis;
  const timers=methods(timerOwner,['setTimeout','clearTimeout']);
  const now=()=>{const value=clock();if(!Number.isSafeInteger(value)||value<0||value>8640000000000000-INFRA)fault('INTERNAL_ERROR');return value;};
  const uuid=()=>{const value=random();if(typeof value!=='string'||!UUID.test(value))fault('INTERNAL_ERROR');return value;};
  let disposed=false,reconciling=null,disposing=null;
  const epochs=new Set(),requestQueues=new Map(),documentQueues=new Map(),leases=new Map(),known=new Map(),cleanups=new Map(),cleanupFollowups=new Set();
  const epoch=(deadline=now()+INFRA,allowDisposed=false)=>{
    const value=makeEpoch({now,timers,disposed:()=>disposed,onClose:entry=>epochs.delete(entry)},deadline,allowDisposed);epochs.add(value);return value;
  };
  async function lock(map,key,s,operation){
    const prior=map.get(key)||Promise.resolve();let release;
    const barrier=new Promise(resolve=>{release=resolve;});
    const tail=prior.catch(noop).then(()=>barrier);tail.catch(noop);map.set(key,tail);
    tail.then(()=>{if(map.get(key)===tail)map.delete(key);});
    try{await s.call(()=>prior);s.check();return await operation();}
    finally{release();}
  }
  const docLock=(job,s,fn)=>lock(documentQueues,documentKey(job.binding||job),s,fn);
  async function loadJobs(s){
    const items=[];let cursor;const seen=new Set();
    do{
      const page=await s.call(()=>jobs.listAuditJobs(cursor?{cursor,limit:100}:{limit:100}));
      if(!page||!Array.isArray(page.items))fault('INTERNAL_ERROR');
      items.push(...page.items);cursor=page.cursor;
      if(cursor!==null){if(typeof cursor!=='string'||!UUID.test(cursor)||seen.has(cursor))fault('INTERNAL_ERROR');seen.add(cursor);}
    }while(cursor!==null);
    for(const job of items)known.set(job.id,job);
    return items;
  }
  function disarm(id){const entry=leases.get(id);if(entry){timers.clearTimeout(entry.timer);leases.delete(id);}}
  function arm(job){
    if(disposed||TERMINAL.has(job.state)){disarm(job.id);return;}
    const expires=Date.parse(job.leaseExpiresAt),old=leases.get(job.id);
    if(old?.expires===expires)return;disarm(job.id);
    const timer=timers.setTimeout(()=>{
      leases.delete(job.id);if(disposed)return;
      for(const s of epochs)if(s.job?.id===job.id)s.invalidate('JOB_INTERRUPTED');
      cleanup(job.id,'JOB_INTERRUPTED').catch(noop);
    },Math.max(0,expires-now()));
    leases.set(job.id,{timer,expires});
  }
  function bind(s,job,dirty=false,receipt=null){
    s.bind(job,dirty,receipt);known.set(job.id,job);
    s.setDeadline(TERMINAL.has(job.state)?now()+INFRA:Date.parse(job.leaseExpiresAt));s.check();
    arm(job);
  }
  const getJob=async(s,id)=>{
    const job=await s.call(()=>jobs.getAuditJob(id));if(!job)fault('JOB_NOT_FOUND');known.set(job.id,job);return job;
  };
  async function readReceipt(s,ctx){
    const receipt=await s.call(()=>jobs.getAuditReceipt(ctx.request.requestId));
    if(receipt)tuple(receipt,ctx);return receipt;
  }
  function actorMatches(ctx,job){
    const actor=ctx.actor,b=job.binding;
    if(actor.kind==='content'&&(actor.tabId!==b.tabId||actor.windowId!==b.windowId||actor.documentId!==b.documentId||actor.origin!==b.expectedOrigin))fault('UNAUTHORIZED_SENDER');
  }
  async function authority(s,ctx,job){
    actorMatches(ctx,job);
    await s.call(signal=>source.assertBinding(identity(job.binding),signal));
    if(job.binding.analysisMode==='autorun'&&await s.call(signal=>site.isAllowed(job.binding.expectedOrigin,signal))!==true)fault('PERMISSION_REVOKED');
  }
  function pins(all,slots,binding){
    const key=documentKey(binding),values=new Set();
    for(const job of all)if(documentKey(job.binding)===key&&job.binding.documentSessionId!==null)values.add(job.binding.documentSessionId);
    for(const slot of slots){
      const backing=all.find(job=>job.id===slot.jobId);
      if(backing&&validSlot(slot,backing,slot.phase)&&documentKey(slot.control)===key&&slot.control.documentSessionId!==null)values.add(slot.control.documentSessionId);
    }
    if(values.size>1)fault('STALE_DOCUMENT');
    if(values.size===0){
      const generations=new Set();let maximum=0;
      for(const job of all)if(documentKey(job.binding)===key){
        if(generations.has(job.binding.generation))fault('STALE_DOCUMENT');
        generations.add(job.binding.generation);maximum=Math.max(maximum,job.binding.generation);
      }
      // Complete null-session history proves no HELLO has ever pinned a UUID.
      // A gap may have hidden an older pin; session loss does not authorize repin.
      if(generations.size!==maximum)fault('STALE_DOCUMENT');
    }
    return [...values][0]||null;
  }
  function latest(all,binding){return all.filter(job=>documentKey(job.binding)===documentKey(binding)).sort((a,b)=>b.binding.generation-a.binding.generation)[0]||null;}
  const slotsFor=async s=>s.call(()=>session.listOwn());
  function validSlot(slot,job,phase){
    if(!slot||slot.jobId!==job.id||slot.phase!==phase)return false;
    const b=job.binding,c=slot.control;
    if(!c||c.tabId!==b.tabId||c.windowId!==b.windowId||c.documentId!==b.documentId||c.origin!==b.expectedOrigin||c.generation!==b.generation||c.autoCount!==b.autoCount||c.activeJobId!==job.id)return false;
    if(phase==='reservation'){
      const g=slot.grant;
      return b.analysisMode==='manual'&&slot.token===null&&g&&g.jobId===job.id&&g.tabId===b.tabId&&g.windowId===b.windowId&&g.documentId===b.documentId&&g.expectedOrigin===b.expectedOrigin&&g.generation===b.generation&&scopeEqual(g.scope,b.scope)&&g.consumedBy===null&&g.issuedAt===job.createdAt&&g.expiresAt===job.leaseExpiresAt&&c.lastStartedAt===job.createdAt;
    }
    const t=slot.token;
    return t&&t.jobId===job.id&&t.tabId===b.tabId&&t.windowId===b.windowId&&t.documentId===b.documentId&&t.expectedOrigin===b.expectedOrigin&&t.documentSessionId===b.documentSessionId&&c.documentSessionId===b.documentSessionId&&t.generation===b.generation&&t.trigger===b.trigger&&t.analysisMode===b.analysisMode&&t.leaseExpiresAt===job.leaseExpiresAt&&scopeEqual(t.scope,b.scope)&&Date.parse(c.lastStartedAt)+5000===Date.parse(t.leaseExpiresAt)&&
      (b.analysisMode==='manual'?slot.grant?.consumedBy?.documentSessionId===b.documentSessionId&&scopeEqual(slot.grant.scope,b.scope):slot.grant===null);
  }
  async function slot(s,job,phase){
    const all=await slotsFor(s),value=all.find(entry=>entry.jobId===job.id&&entry.phase===phase);
    if(!validSlot(value,job,phase))fault('JOB_INTERRUPTED');return value;
  }
  function control(job,sessionId,startedAt){
    const b=job.binding;return {tabId:b.tabId,windowId:b.windowId,documentId:b.documentId,origin:b.expectedOrigin,documentSessionId:sessionId,generation:b.generation,autoCount:b.autoCount,lastStartedAt:startedAt,activeJobId:job.id};
  }
  function bindingResult(job,value){
    const t=value.token;
    return freeze({status:'running',jobId:job.id,token:t.token,generation:t.generation,trigger:t.trigger,analysisMode:t.analysisMode,documentSessionId:t.documentSessionId,leaseExpiresAt:t.leaseExpiresAt,scope:{...t.scope}});
  }
  async function removeSlots(s,id){
    await s.call(()=>session.removeExact({jobId:id,phase:'reservation'}));
    await s.call(()=>session.removeExact({jobId:id,phase:'binding'}));
  }
  async function repair(s,job){
    if(!sink)fault('OPERATION_NOT_READY');
    const ref=refOf(job),value=await s.call(signal=>sink.peek(ref,{signal}));
    if(value===null)fault('AUDIT_RESULT_EXPIRED');
    const checked=fields(value,['jobId','ephemeralAnalysisId','contentHash','status']);
    if(!['pending','published'].includes(checked.status)||!equal(safeRef({jobId:checked.jobId,ephemeralAnalysisId:checked.ephemeralAnalysisId,contentHash:checked.contentHash}),ref))fault('INTERNAL_ERROR');
    if(checked.status==='pending')await s.call(signal=>sink.publish(ref,job,{signal}));
    return ref;
  }
  async function pendingInitFailed(s,job,code){
    const receipt=await s.call(()=>jobs.getAuditReceipt(job.requestId));
    if(receipt?.state==='pending')await s.call(signal=>jobs.transitionAuditJob(job.id,[job.state],null,failed(receipt,code),{signal}));
  }
  async function cleanupBody(s,id,code='JOB_INTERRUPTED',ref=null,operationReceipt=null){
    if(ref&&ref.jobId!==id)fault('INTERNAL_ERROR');
    let job=await s.call(()=>jobs.getAuditJob(id));
    if(!job){await removeSlots(s,id);if(ref&&sink)await s.call(signal=>sink.discardExact(ref,{signal}));return;}
    if(!TERMINAL.has(job.state)){
      let r=operationReceipt;
      if(r){
        const existing=await s.call(()=>jobs.getAuditReceipt(r.requestId));
        if(existing&&existing.state!=='pending')r=null;
        else if(existing)r=existing;
      }
      const safe=auditFailure(null,code).error;
      const out=await s.call(signal=>jobs.transitionAuditJob(id,ACTIVE,patch(job,'interrupted',now(),{error:{code:safe.code,retryable:safe.retryable}}),r?failed(r,safe.code):null,{signal}));
      job=out.job;known.set(id,job);
    }
    // A timed-out/disposed operation may have committed. Preserve its winning
    // result; discard only another exact ref for this same job.
    if(job.state==='succeeded'&&ref&&sink&&!sameRef(ref,refOf(job)))await s.call(signal=>sink.discardExact(ref,{signal}));
    if(job.state!=='succeeded'){
      await pendingInitFailed(s,job,code);
      if(operationReceipt){
        const existing=await s.call(()=>jobs.getAuditReceipt(operationReceipt.requestId));
        if(!existing||existing.state==='pending')await s.call(signal=>jobs.transitionAuditJob(job.id,[job.state],null,failed(existing||operationReceipt,code),{signal}));
      }
      if(ref&&sink)await s.call(signal=>sink.discardExact(ref,{signal}));
    }
    if(TERMINAL.has(job.state)){disarm(id);await removeSlots(s,id);}
  }
  function cleanup(id,code='JOB_INTERRUPTED',ref=null,receipt=null){
    if(cleanups.has(id)){
      const pending=cleanups.get(id);
      if(!ref&&!receipt)return pending;
      const followup=pending.catch(noop).then(()=>cleanup(id,code,ref,receipt));
      cleanupFollowups.add(followup);
      followup.then(()=>cleanupFollowups.delete(followup),()=>cleanupFollowups.delete(followup));
      return followup;
    }
    const s=epoch(now()+INFRA,true);
    const work=(async()=>{
      const job=await s.call(()=>jobs.getAuditJob(id));
      if(!job){await removeSlots(s,id);if(ref&&sink)await s.call(signal=>sink.discardExact(ref,{signal}));return;}
      await docLock(job,s,()=>cleanupBody(s,id,code,ref,receipt));
    })().catch(error=>{throw mapped(error);}).finally(()=>{s.finish();if(cleanups.get(id)===work)cleanups.delete(id);});
    work.catch(noop);cleanups.set(id,work);return work;
  }
  function lateJob(id,ref=null,receipt=null){return ()=>cleanup(id,'JOB_INTERRUPTED',ref,receipt);}
  async function run(type,input,operation){
    const ctx=context(input,type),s=epoch();
    try{
      return freeze(await s.run(async()=>{
        await s.call(()=>ready);
        return lock(requestQueues,ctx.request.requestId,s,()=>operation(s,ctx));
      }));
    }catch(error){
      const safe=mapped(error);
      if(s.job&&s.job.state!=='succeeded'&&(s.dirty||s.closed))cleanup(s.job.id,safe.code,s.staged,s.receipt).catch(noop);
      throw safe;
    }finally{s.finish();}
  }

  async function existingResult(s,ctx,receipt,job){
    actorMatches(ctx,job);bind(s,job);await authority(s,ctx,job);
    if(receipt.state==='failed')fault(receipt.error.code,receipt.error.details?.path);
    if(receipt.state==='pending')return null;
    switch(ctx.request.type){
      case 'START_PAGE_ANALYSIS':return {jobId:job.id};
      case 'ANALYSIS_HELLO':{
        if(TERMINAL.has(job.state))return {status:'terminal',job:jobs.publicAuditJob(job)};
        const value=await slot(s,job,'binding');checkHello(ctx,job,value);
        return bindingResult(job,value);
      }
      case 'COMPLETE_ANALYSIS':return repair(s,job);
      case 'ABORT_ANALYSIS':case 'CANCEL_JOB':return {job:jobs.publicAuditJob(job)};
      default:fault('BAD_MESSAGE');
    }
  }
  function checkHello(ctx,job,value){
    const p=ctx.request.payload,b=job.binding;
    if(p.documentSessionId!==b.documentSessionId)fault('STALE_DOCUMENT');
    if(p.generation!==b.generation||p.trigger!==b.trigger)fault('GENERATION_MISMATCH');
    if(b.analysisMode==='manual'){
      if(p.manualGrant!==value.grant?.grant||!value.grant?.consumedBy)fault('UNAUTHORIZED_SENDER');
    }else if(own(p,'manualGrant'))fault('UNAUTHORIZED_SENDER');
  }
  async function planAuto(binding, signal) {
    const s = epoch();
    const onAbort = () => s.invalidate('JOB_INTERRUPTED');
    signal?.addEventListener('abort', onAbort, {once: true});
    if (signal?.aborted) onAbort();
    try {
      return await s.run(async () => {
        await s.call(() => ready);
        return docLock(binding, s, async () => {
          await s.call(signal => source.assertBinding(identity(binding), signal));
          if (await s.call(signal => site.isAllowed(binding.expectedOrigin, signal)) !== true) fault('PERMISSION_DENIED');
          const all = await loadJobs(s);
          const previous = latest(all, binding);
          const count = previous?.binding.autoCount ?? 0;
          if (count >= 10) fault('ANALYSIS_THROTTLED');
          const pin = pins(all, await slotsFor(s), binding);
          let waitMs = 0;
          if (previous) {
            const deadline = Date.parse(previous.leaseExpiresAt);
            const started = previous.binding.analysisMode === 'manual' && previous.binding.documentSessionId === null
              ? Date.parse(previous.createdAt) : deadline - 5000;
            const next = TERMINAL.has(previous.state) ? started + 3000 : deadline;
            waitMs = Math.max(0, next - now());
          }
          return {generation: (previous?.binding.generation ?? 0) + 1, documentSessionId: pin ?? uuid(), waitMs};
        });
      });
    } finally {
      signal?.removeEventListener('abort', onAbort);
      s.finish();
    }
  }
  async function finalizeStart(s,job){
    const first=await s.call(()=>jobs.getAuditReceipt(job.requestId));
    if(!first||first.type!=='START_PAGE_ANALYSIS')fault('INTERNAL_ERROR');
    if(first.state==='failed')fault(first.error.code);
    if(first.state==='pending')await s.call(signal=>jobs.transitionAuditJob(job.id,[job.state],null,succeeded(first,{kind:'job',jobId:job.id}),{signal}));
  }
  async function deliver(s,job,value){
    if(!delivery)fault('OPERATION_NOT_READY');
    const g=value.grant;
    await s.call(signal=>delivery(freeze({binding:identity(job.binding),jobId:job.id,grant:g.grant,generation:g.generation,scope:{...g.scope},expiresAt:g.expiresAt,
      documentSessionId:value.control.documentSessionId}),signal),lateJob(job.id,null,s.receipt));
  }
  async function startExisting(s,ctx,receipt,job){
    const replay=await existingResult(s,ctx,receipt,job);if(replay)return replay;
    if(job.state!=='queued'||job.binding.analysisMode!=='manual')fault('JOB_INTERRUPTED');
    const value=await slot(s,job,'reservation');
    if(Date.parse(value.grant.expiresAt)<=now())fault('JOB_INTERRUPTED');
    s.bind(job,true,receipt);await deliver(s,job,value);await finalizeStart(s,job);
    return {jobId:job.id};
  }
  async function clearExpired(s,all,binding){
    for(const job of all)if(documentKey(job.binding)===documentKey(binding)&&!TERMINAL.has(job.state)&&Date.parse(job.leaseExpiresAt)<=now()){
      await cleanupBody(s,job.id,'JOB_INTERRUPTED');
    }
  }
  const startManual=input=>run('START_PAGE_ANALYSIS',input,async(s,ctx)=>{
    if(!delivery)fault('OPERATION_NOT_READY');
    const prior=await readReceipt(s,ctx);
    if(prior){
      const job=await getJob(s,prior.jobId);
      return docLock(job,s,async()=>startExisting(s,ctx,await readReceipt(s,ctx),await getJob(s,job.id)));
    }
    const selection=await s.call(signal=>source.resolveSelection(own(ctx.request.payload,'tabId')?{tabId:ctx.request.payload.tabId}:{},signal));
    return docLock(selection,s,async()=>{
      const again=await readReceipt(s,ctx);
      if(again)return startExisting(s,ctx,again,await getJob(s,again.jobId));
      let all=await loadJobs(s);await clearExpired(s,all,selection);all=await loadJobs(s);
      const previous=latest(all,selection),slots=await slotsFor(s),pin=pins(all,slots,selection),at=now();
      const scope=own(ctx.request.payload,'regionNodeKey')?{mode:'selected-region',regionNodeKey:ctx.request.payload.regionNodeKey}:{mode:'page-inventory',regionNodeKey:null};
      const job={id:uuid(),requestId:ctx.request.requestId,kind:'page-analysis',state:'queued',createdAt:new Date(at).toISOString(),updatedAt:new Date(at).toISOString(),leaseExpiresAt:new Date(at+10000).toISOString(),phase:'awaiting-hello',
        binding:{...selection,documentSessionId:null,analysisMode:'manual',generation:(previous?.binding.generation||0)+1,trigger:'manual',autoCount:previous?.binding.autoCount||0,scope},result:null,error:null};
      const receipt=receiptFor(ctx,job,at);
      const out=await s.call(signal=>jobs.createAuditJobAndReceipt(job,receipt,{signal}),result=>result?.outcome==='created'?cleanup(result.job.id,'JOB_INTERRUPTED',null,receipt):undefined);
      if(out.outcome==='replayed')return startExisting(s,ctx,out.receipt,out.job);
      if(out.outcome!=='created')fault('INTERNAL_ERROR');
      bind(s,out.job,true,out.receipt);
      const grant={grant:uuid(),jobId:job.id,...identity(job.binding),generation:job.binding.generation,scope:{...scope},issuedAt:job.createdAt,expiresAt:job.leaseExpiresAt,consumedBy:null};
      const reservation={version:1,jobId:job.id,phase:'reservation',control:control(job,pin,job.createdAt),grant,token:null};
      await s.call(()=>session.put(reservation),lateJob(job.id,null,out.receipt));
      await deliver(s,job,reservation);await finalizeStart(s,job);
      return {jobId:job.id};
    });
  });
  async function makeRunning(s,ctx,job,reservation=null,oldBinding=null){
    const p=ctx.request.payload;
    let accepted=job.binding.analysisMode==='autorun'?Date.parse(job.createdAt):now(),value=oldBinding;
    if(value)accepted=Date.parse(value.control.lastStartedAt);
    const at=new Date(accepted).toISOString(),lease=new Date(accepted+5000).toISOString();
    if(accepted<Date.parse(job.createdAt)||accepted+5000<=now())fault('JOB_INTERRUPTED');
    const running={...job,state:'running',phase:'collecting',updatedAt:at,leaseExpiresAt:lease,binding:{...job.binding,documentSessionId:p.documentSessionId}};
    const receipt=receiptFor(ctx,job,accepted);
    if(!value){
      const token={jobId:job.id,token:uuid(),...identity(job.binding),documentSessionId:p.documentSessionId,analysisMode:job.binding.analysisMode,generation:job.binding.generation,trigger:job.binding.trigger,leaseExpiresAt:lease,scope:{...job.binding.scope}};
      const grant=reservation?{...reservation.grant,consumedBy:{documentSessionId:p.documentSessionId,helloRequestId:ctx.request.requestId}}:null;
      value={version:1,jobId:job.id,phase:'binding',control:control(job,p.documentSessionId,at),grant,token};
    }
    if(!validSlot(value,running,'binding'))fault('INTERNAL_ERROR');
    s.bind(job,true,receipt);s.setDeadline(accepted+5000);
    // Accepted consumption replaces the private queued watchdog immediately.
    // The preview is not persisted; JOBS still owns the actual running commit.
    arm(running);
    if(reservation)await finalizeStart(s,job);
    await s.call(()=>session.put(value),lateJob(job.id,null,receipt));
    const out=await s.call(signal=>jobs.transitionAuditJob(job.id,['queued'],patch(job,'running',accepted,{documentSessionId:p.documentSessionId,leaseExpiresAt:lease}),succeeded(receipt,{kind:'job',jobId:job.id}),{signal}),lateJob(job.id,null,receipt));
    if(out.outcome==='state-mismatch')fault('JOB_INTERRUPTED');
    bind(s,out.job,true,out.receipt);
    if(out.job.state!=='running')fault('JOB_INTERRUPTED');
    return bindingResult(out.job,value);
  }
  const hello=input=>run('ANALYSIS_HELLO',input,async(s,ctx)=>{
    const p=ctx.request.payload,binding={tabId:ctx.actor.tabId,windowId:ctx.actor.windowId,documentId:ctx.actor.documentId,expectedOrigin:ctx.actor.origin};
    return docLock(binding,s,async()=>{
      const prior=await readReceipt(s,ctx);
      if(prior){
        const job=await getJob(s,prior.jobId),result=await existingResult(s,ctx,prior,job);
        if(result)return result;
        // An autorun queued admission without a completed binding is interrupted.
        s.bind(job,true,prior);fault('JOB_INTERRUPTED');
      }
      let all=await loadJobs(s),current=latest(all,binding),slots=await slotsFor(s);
      const pin=pins(all,slots,binding);
      if(pin!==null&&pin!==p.documentSessionId)fault('STALE_DOCUMENT');
      if(current&&p.generation===current.binding.generation){
        actorMatches(ctx,current);
        if(TERMINAL.has(current.state))fault('UNAUTHORIZED_SENDER');
        if(current.binding.analysisMode==='manual'&&!own(p,'manualGrant')||current.binding.analysisMode==='autorun'&&own(p,'manualGrant'))fault('UNAUTHORIZED_SENDER');
        if(current.state==='running'){
          const value=await slot(s,current,'binding');checkHello(ctx,current,value);bind(s,current);await authority(s,ctx,current);
          const receipt=receiptFor(ctx,current,now());
          const out=await s.call(signal=>jobs.transitionAuditJob(current.id,['running'],null,succeeded(receipt,{kind:'job',jobId:current.id}),{signal}),lateJob(current.id));
          if(out.outcome==='state-mismatch')fault('JOB_INTERRUPTED');
          return bindingResult(out.job,value);
        }
        if(current.binding.analysisMode!=='manual')fault('JOB_INTERRUPTED');
        const reservation=await slot(s,current,'reservation'),g=reservation.grant;
        if(p.manualGrant!==g.grant||p.trigger!=='manual'||Date.parse(g.expiresAt)<=now())fault('UNAUTHORIZED_SENDER');
        const existingBinding=slots.find(value=>value.jobId===current.id&&value.phase==='binding');
        if(existingBinding&&(existingBinding.grant?.consumedBy?.helloRequestId!==ctx.request.requestId||existingBinding.token?.documentSessionId!==p.documentSessionId))fault('UNAUTHORIZED_SENDER');
        bind(s,current);await authority(s,ctx,current);
        return makeRunning(s,ctx,current,reservation,existingBinding||null);
      }
      if(own(p,'manualGrant'))fault('UNAUTHORIZED_SENDER');
      if(p.trigger==='manual')fault('BAD_MESSAGE');
      await clearExpired(s,all,binding);all=await loadJobs(s);current=latest(all,binding);
      await s.call(signal=>source.assertBinding(identity(binding),signal));
      if(await s.call(signal=>site.isAllowed(binding.expectedOrigin,signal))!==true)fault('PERMISSION_DENIED');
      const accepted=now(),at=new Date(accepted).toISOString();
      const job={id:uuid(),requestId:ctx.request.requestId,kind:'page-analysis',state:'queued',createdAt:at,updatedAt:at,leaseExpiresAt:new Date(accepted+5000).toISOString(),phase:'awaiting-hello',
        binding:{...binding,documentSessionId:p.documentSessionId,analysisMode:'autorun',generation:p.generation,trigger:p.trigger,autoCount:(current?.binding.autoCount||0)+1,scope:{mode:'page-inventory',regionNodeKey:null}},result:null,error:null};
      const receipt=receiptFor(ctx,job,accepted);
      const out=await s.call(signal=>jobs.createAuditJobAndReceipt(job,receipt,{signal}),result=>result?.outcome==='created'?cleanup(result.job.id,'JOB_INTERRUPTED',null,receipt):undefined);
      if(out.outcome==='replayed'){
        const result=await existingResult(s,ctx,out.receipt,out.job);if(result)return result;
        s.bind(out.job,true,out.receipt);fault('JOB_INTERRUPTED');
      }
      if(out.outcome!=='created')fault('INTERNAL_ERROR');
      bind(s,out.job,true,out.receipt);
      return makeRunning(s,ctx,out.job);
    });
  });

  function checkDraft(draft,job){
    const b=job.binding;
    if(!plain(draft)||draft.documentSessionId!==b.documentSessionId)fault('STALE_DOCUMENT');
    if(!plain(draft.collection)||draft.collection.generation!==b.generation||draft.collection.trigger!==b.trigger)fault('GENERATION_MISMATCH');
    if(!plain(draft.scope)||Object.keys(draft.scope).length!==2||!scopeEqual(draft.scope,b.scope))fault('BAD_MESSAGE');
    if(typeof draft.url!=='string')fault('BAD_MESSAGE');
    try{const url=new URL(draft.url);if(!['http:','https:'].includes(url.protocol)||url.origin!==b.expectedOrigin)fault('BAD_MESSAGE');}
    catch{fault('BAD_MESSAGE');}
    if(draft.derivedFromId!==null||!Array.isArray(draft.captureRefs)||draft.captureRefs.length||!Array.isArray(draft.observationRefs)||draft.observationRefs.length)fault('BAD_MESSAGE');
  }
  async function live(s,ctx,job){
    actorMatches(ctx,job);
    if(job.state!=='running')fault('JOB_INTERRUPTED');
    const value=await slot(s,job,'binding');
    if(ctx.request.payload.token!==value.token.token)fault('UNAUTHORIZED_SENDER');
    bind(s,job);await authority(s,ctx,job);return value;
  }
  const complete=input=>run('COMPLETE_ANALYSIS',input,async(s,ctx)=>{
    if(!factory||!sink)fault('OPERATION_NOT_READY');
    const first=await getJob(s,ctx.request.payload.jobId);
    return docLock(first,s,async()=>{
      const job=await getJob(s,first.id),prior=await readReceipt(s,ctx);
      if(prior){
        if(prior.jobId!==job.id)fault('REQUEST_CONFLICT');
        const result=await existingResult(s,ctx,prior,job);
        if(result)return result;
        await live(s,ctx,job);s.bind(job,true,prior);fault('JOB_INTERRUPTED');
      }
      await live(s,ctx,job);
      const draft=ctx.request.payload.analysisDraft;checkDraft(draft,job);
      const recordId=uuid(),receivedAt=new Date(now()).toISOString();
      let record;
      try{
        const measured={environment:canonicalJSON(draft.environment),collection:canonicalJSON(draft.collection)};
        const prepared=await s.call(signal=>factory.prepare(freeze({draft,binding:freeze({...job.binding,scope:{...job.binding.scope}}),recordId,receivedAt}),{signal}));
        record=projectPageAnalysis(prepared).recordWithoutContentHash;
        if(record.id!==recordId||record.createdAt!==receivedAt)fault('BAD_MESSAGE');
        checkDraft(record,job);
        if(canonicalJSON(record.environment)!==measured.environment||canonicalJSON(record.collection)!==measured.collection)fault('BAD_MESSAGE');
        record={...record,contentHash:await s.call(()=>hashPageAnalysis(record))};
        if(!validatePageAnalysis(record).ok)fault('BAD_MESSAGE');
        record=freeze(record);
      }catch(error){
        const safe=mapped(error);if(safe.code==='JOB_INTERRUPTED')throw safe;
        if(error instanceof AuditControlError)throw error;fault('BAD_MESSAGE');
      }
      const ref=freeze({jobId:job.id,ephemeralAnalysisId:record.id,contentHash:record.contentHash});
      s.stage(ref);
      const staged=await s.call(signal=>sink.stage({jobId:job.id,record},{signal}),lateJob(job.id,ref));
      const checked=safeRef(staged);
      if(checked.jobId!==ref.jobId||checked.ephemeralAnalysisId!==ref.ephemeralAnalysisId||checked.contentHash!==ref.contentHash)fault('INTERNAL_ERROR');
      await authority(s,ctx,job);
      const receipt=receiptFor(ctx,job,now());s.bind(job,true,receipt);
      const out=await s.call(signal=>jobs.transitionAuditJob(job.id,['running'],patch(job,'succeeded',now(),{result:{ephemeralAnalysisId:ref.ephemeralAnalysisId,contentHash:ref.contentHash},error:null}),succeeded(receipt,{kind:'ephemeral',...ref}),{signal}),lateJob(job.id,ref,receipt));
      bind(s,out.job,true,out.receipt);
      if(out.outcome==='state-mismatch'){
        if(out.job.state==='succeeded'){
          if(out.job.result.ephemeralAnalysisId!==ref.ephemeralAnalysisId||out.job.result.contentHash!==ref.contentHash)await s.call(signal=>sink.discardExact(ref,{signal}));
          return repair(s,out.job);
        }
        await s.call(signal=>sink.discardExact(ref,{signal}));fault('JOB_INTERRUPTED');
      }
      if(out.job.state!=='succeeded')fault('INTERNAL_ERROR');
      disarm(job.id);await removeSlots(s,job.id);
      await s.call(signal=>sink.publish(ref,out.job,{signal}));
      return ref;
    });
  });
  const abort=input=>run('ABORT_ANALYSIS',input,async(s,ctx)=>{
    const first=await getJob(s,ctx.request.payload.jobId);
    return docLock(first,s,async()=>{
      const job=await getJob(s,first.id),prior=await readReceipt(s,ctx);
      if(prior){
        if(prior.jobId!==job.id)fault('REQUEST_CONFLICT');
        const result=await existingResult(s,ctx,prior,job);if(result)return result;
      }
      if(TERMINAL.has(job.state)){
        actorMatches(ctx,job);
        const value=await slot(s,job,'binding');
        if(value.token.token!==ctx.request.payload.token)fault('UNAUTHORIZED_SENDER');
        bind(s,job);await authority(s,ctx,job);
        const receipt=prior||receiptFor(ctx,job,now());
        const out=await s.call(signal=>jobs.transitionAuditJob(job.id,[job.state],null,succeeded(receipt,{kind:'ack',jobId:job.id}),{signal}));
        return {job:jobs.publicAuditJob(out.job)};
      }
      await live(s,ctx,job);
      const failedState=['COLLECTOR_ERROR','SCANNER_UNAVAILABLE'].includes(ctx.request.payload.reason),code=failedState?(ctx.request.payload.reason==='SCANNER_UNAVAILABLE'?'OPERATION_NOT_READY':'INTERNAL_ERROR'):ctx.request.payload.reason==='PERMISSION_REVOKED'?'PERMISSION_REVOKED':'JOB_INTERRUPTED';
      const safe=auditFailure(null,code).error,receipt=prior||receiptFor(ctx,job,now());s.bind(job,true,receipt);
      const out=await s.call(signal=>jobs.transitionAuditJob(job.id,ACTIVE,patch(job,failedState?'failed':'interrupted',now(),{error:{code,retryable:safe.retryable}}),succeeded(receipt,{kind:'ack',jobId:job.id}),{signal}),lateJob(job.id,null,receipt));
      known.set(job.id,out.job);disarm(job.id);await removeSlots(s,job.id);return {job:jobs.publicAuditJob(out.job)};
    });
  });
  const cancel=input=>run('CANCEL_JOB',input,async(s,ctx)=>{
    const first=await getJob(s,ctx.request.payload.jobId);
    return docLock(first,s,async()=>{
      const job=await getJob(s,first.id),prior=await readReceipt(s,ctx);
      if(prior){
        if(prior.jobId!==job.id)fault('REQUEST_CONFLICT');
        const result=await existingResult(s,ctx,prior,job);if(result)return result;
      }
      bind(s,job);await authority(s,ctx,job);
      const receipt=prior||receiptFor(ctx,job,now());s.bind(job,true,receipt);
      const out=await s.call(signal=>jobs.transitionAuditJob(job.id,[job.state],TERMINAL.has(job.state)?null:patch(job,'cancelled',now(),{error:{code:'JOB_CANCELLED',retryable:false}}),succeeded(receipt,{kind:'ack',jobId:job.id}),{signal}),lateJob(job.id,null,receipt));
      known.set(job.id,out.job);disarm(job.id);await removeSlots(s,job.id);return {job:jobs.publicAuditJob(out.job)};
    });
  });
  const getJobResult=input=>run('GET_JOB',input,async(s,ctx)=>{
    const p=ctx.request.payload;
    if(own(p,'jobId'))return {kind:'job',job:jobs.publicAuditJob(await getJob(s,p.jobId))};
    const receipt=await s.call(()=>jobs.getAuditReceipt(p.requestId));if(!receipt)fault('JOB_NOT_FOUND');
    return {kind:'receipt',receipt:jobs.publicAuditReceipt(receipt)};
  });
  async function listPending(s){
    if(!sink)return [];
    const result=[];let cursor;const seen=new Set();
    do{
      const page=await s.call(signal=>sink.listPending(cursor?{cursor,limit:100}:{limit:100},{signal}));
      const checked=fields(page,['items','cursor']);
      if(!Array.isArray(checked.items)||checked.items.length>100)fault('INTERNAL_ERROR');
      result.push(...checked.items.map(safeRef));cursor=checked.cursor;
      if(cursor!==null){if(typeof cursor!=='string'||!UUID.test(cursor)||seen.has(cursor))fault('INTERNAL_ERROR');seen.add(cursor);}
    }while(cursor!==null);
    return result;
  }
  function releases(options){
    const input=fields(options,[],['releasedDocuments']),value=own(input,'releasedDocuments')?input.releasedDocuments:[];
    if(!Array.isArray(value)||Object.getPrototypeOf(value)!==Array.prototype||Object.getOwnPropertySymbols(value).length||value.length>50000)fault('BAD_MESSAGE');
    const descriptors=Object.getOwnPropertyDescriptors(value),out=[];
    if(Object.keys(descriptors).length!==value.length+1)fault('BAD_MESSAGE');
    for(let i=0;i<value.length;i++){
      const entry=descriptors[i];if(!entry||!own(entry,'value')||!entry.enumerable)fault('BAD_MESSAGE');
      const item=fields(entry.value,['tabId','documentId']);
      if(!Number.isSafeInteger(item.tabId)||item.tabId<0||typeof item.documentId!=='string'||!item.documentId.length||item.documentId.length>128||/[^\x20-\x7e]/.test(item.documentId))fault('BAD_MESSAGE');
      out.push(item);
    }
    if(new TextEncoder().encode(JSON.stringify(out)).length>256*1024)fault('BAD_MESSAGE');
    return freeze(out);
  }
  async function recover(s,options={},initial=false){
    const released=releases(options);
    // Validate trusted release input through the same job repository contract;
    // no release is inferred from probes, visibility or navigation.
    const all=await loadJobs(s),slots=await slotsFor(s),pending=await listPending(s);
    for(const slot of slots){
      const backing=await s.call(()=>jobs.getAuditJob(slot.jobId));
      if(!backing)await s.call(()=>session.removeExact({jobId:slot.jobId,phase:slot.phase}));
    }
    for(const item of all){
      const process=async()=>{
        const job=await s.call(()=>jobs.getAuditJob(item.id));if(!job)return;
        known.set(job.id,job);
        // Queue acquisition can wait behind START/HELLO/COMPLETE. Refresh every
        // authority input after the lock; pre-lock snapshots are enumeration only.
        const currentJobs=await loadJobs(s),currentSlots=await slotsFor(s),currentPending=await listPending(s);
        const refs=currentPending.filter(ref=>ref.jobId===job.id);
        if(TERMINAL.has(job.state)){
          disarm(job.id);
          if(job.state==='succeeded'&&sink){
            const winner=refOf(job);
            for(const ref of refs)if(!sameRef(ref,winner))await s.call(signal=>sink.discardExact(ref,{signal}));
            try{await repair(s,job);}catch(error){if(mapped(error).code!=='AUDIT_RESULT_EXPIRED')throw error;}
          }else if(sink)for(const ref of refs)await s.call(signal=>sink.discardExact(ref,{signal}));
          await removeSlots(s,job.id);return;
        }
        let valid=Date.parse(job.leaseExpiresAt)>now(),candidate=currentSlots.find(value=>value.jobId===job.id&&value.phase===(job.state==='queued'?'reservation':'binding'));
        valid=valid&&validSlot(candidate,job,job.state==='queued'?'reservation':'binding')&&(job.state!=='queued'||job.binding.analysisMode==='manual')&&refs.length===0;
        if(valid)try{
          await s.call(signal=>source.assertBinding(identity(job.binding),signal));
          if(job.binding.analysisMode==='autorun')valid=await s.call(signal=>site.isAllowed(job.binding.expectedOrigin,signal))===true;
          const pin=pins(currentJobs,currentSlots,job.binding);if(job.binding.documentSessionId!==null&&pin!==job.binding.documentSessionId)valid=false;
        }catch(error){s.check();valid=false;}
        if(valid){arm(job);return;}
        await cleanupBody(s,job.id,'JOB_INTERRUPTED',refs[0]||null);
        if(sink&&refs.length>1)for(const ref of refs.slice(1))await s.call(signal=>sink.discardExact(ref,{signal}));
      };
      if(initial)await process();else await docLock(item,s,process);
    }
    if(sink)for(const ref of pending){
      const backing=await s.call(()=>jobs.getAuditJob(ref.jobId));
      if(!backing)await s.call(signal=>sink.discardExact(ref,{signal}));
    }
    if(released.length)await s.call(signal=>jobs.pruneAuditReceipts(new Date(now()).toISOString(),{releasedDocuments:released,signal}));
  }
  async function reconcile(options={}){
    if(disposed)fault('JOB_INTERRUPTED');
    if(reconciling)return reconciling;
    const s=epoch();
    const work=(async()=>{await s.call(()=>ready);await recover(s,options,false);})()
      .catch(error=>{throw mapped(error);}).finally(()=>{s.finish();if(reconciling===work)reconciling=null;});
    work.catch(noop);reconciling=work;return work;
  }
  function dispose(){
    if(disposing)return disposing;
    disposed=true;
    const active=[...epochs].filter(s=>!s.cleanup);
    for(const s of active)s.invalidate('JOB_INTERRUPTED');
    for(const id of [...leases.keys()])disarm(id);
    const work=[];
    for(const job of known.values())if(!TERMINAL.has(job.state))work.push(cleanup(job.id,'JOB_INTERRUPTED'));
    disposing=(async()=>{
      // Fenced operations must schedule their exact cleanup before we drain it.
      // Their epochs settle without awaiting an uncancellable dependency.
      await Promise.allSettled(active.map(s=>s.settled));
      await Promise.allSettled([...work,...cleanups.values(),...cleanupFollowups]);
    })();
    return disposing;
  }
  const init=epoch();
  const ready=(async()=>{
    try{await init.call(()=>session.initialize());await recover(init,{},true);}
    catch(error){throw mapped(error);}finally{init.finish();}
  })();
  ready.catch(noop);
  return Object.freeze({ready,planAuto,startManual,hello,complete,abort,cancel,getJob:getJobResult,reconcile,dispose});
}
