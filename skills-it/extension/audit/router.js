import {validateAuditRequest,classifyAuditSender,authorizeAuditType,requestFingerprint,auditFailure} from "./protocol.js";

const encoder=new TextEncoder();
const UUID=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const HASH=/^[0-9a-f]{64}$/;
const ROUTES=Object.freeze({START_PAGE_ANALYSIS:"startManual",ANALYSIS_HELLO:"hello",
  COMPLETE_ANALYSIS:"complete",ABORT_ANALYSIS:"abort",CANCEL_JOB:"cancel",GET_JOB:"getJob"});
const CAPABILITIES=new Set(["SET_ANALYSIS_SITE","GET_CURRENT_ANALYSIS","SAVE_ANALYSIS","GET_AUDIT_RECORD","LIST_AUDIT_RECORDS",
  "DELETE_AUDIT_RECORD","START_OBSERVATION","OBSERVATION_CHUNK","OBSERVATION_FINISH","STOP_OBSERVATION",
  "GET_OBSERVATION_JOB","SAVE_OBSERVATION","DISCARD_OBSERVATION","GET_OBSERVATION_SESSION","LIST_OBSERVATION_SESSIONS",
  "MARK_OBSERVATION_CHECKPOINT","GET_ACTIVE_OBSERVATION","SAVE_MOTION_ASSESSMENT","ACCEPT_MOTION_ASSESSMENT",
  "GET_MOTION_ASSESSMENT","LIST_MOTION_ASSESSMENTS"]);
const MUTATIONS=new Set(["SET_ANALYSIS_SITE","START_PAGE_ANALYSIS","ANALYSIS_HELLO","COMPLETE_ANALYSIS",
  "ABORT_ANALYSIS","CANCEL_JOB","SAVE_ANALYSIS","DELETE_AUDIT_RECORD"]);
const STATES=new Set(["queued","running","succeeded","failed","cancelled","interrupted"]);
const PHASES=new Set(["awaiting-hello","collecting","validating","finished"]);
const TRIGGERS=new Set(["initial","mutation","resize","history","pageshow","resume","manual"]);
const BAD_KEYS=new Set(["__proto__","prototype","constructor"]);
const JOB_FIELDS=["id","requestId","kind","state","createdAt","updatedAt","leaseExpiresAt","phase","result","error"];
const RECEIPT_FIELDS=["requestId","type","createdAt","expiresAt","jobId","state","result","error"];
const own=(object,key)=>Object.hasOwn(object,key);
const isObject=value=>value!==null&&typeof value==="object"&&!Array.isArray(value);

class RouterFault extends Error {
  constructor(code="INTERNAL_ERROR",path) {
    const error=auditFailure(null,code,path).error;
    super(error.message);this.name="AuditRouterError";this.code=error.code;
    if (own(error.details,"path"))this.path=error.details.path;
  }
}
function invalid() { throw new RouterFault(); }
function dataProperty(object,key) {
  if (object===null || !["object","function"].includes(typeof object))return undefined;
  const descriptor=Object.getOwnPropertyDescriptor(object,key);
  return descriptor&&own(descriptor,"value")?descriptor.value:undefined;
}
function mapError(requestId,error) {
  try {
    const code=dataProperty(error,"code"),path=dataProperty(error,"path");
    return auditFailure(requestId,typeof code==="string"?code:"INTERNAL_ERROR",typeof path==="string"?path:undefined);
  } catch { return auditFailure(requestId,"INTERNAL_ERROR"); }
}

/* Only JSON own enumerable data; the response wrapper is included in every limit. */
function responseCopy(input, observation = false) {
  const active=new WeakSet();
  const maxBytes = (observation ? 8 : 1) * 1024 * 1024 + 4096;
  const maxNodes = observation ? 1000016 : 50016;
  let nodes=0,size=0;
  function add(count) { size+=count;if(size>maxBytes)invalid(); }
  function string(value) {
    if(encoder.encode(value).byteLength>65536)invalid();
    add(encoder.encode(JSON.stringify(value)).byteLength);return value;
  }
  function visit(value,depth) {
    if(++nodes>maxNodes || depth>34)invalid();
    if(value===null || typeof value==="boolean") { add(value===null?4:value?4:5);return value; }
    if(typeof value==="string")return string(value);
    if(typeof value==="number") {
      if(!Number.isFinite(value))invalid();add(encoder.encode(JSON.stringify(value)).byteLength);return value;
    }
    if(typeof value!=="object" || active.has(value))invalid();
    const array=Array.isArray(value),prototype=Object.getPrototypeOf(value);
    if(array?prototype!==Array.prototype:prototype!==Object.prototype&&prototype!==null)invalid();
    for(const key in value)if(!own(value,key))invalid();
    const descriptors=Object.getOwnPropertyDescriptors(value),keys=Reflect.ownKeys(descriptors);
    for(const key of keys) {
      if(typeof key!=="string" || BAD_KEYS.has(key) || !own(descriptors[key],"value") ||
        !descriptors[key].enumerable&&!(array&&key==="length"))invalid();
    }
    active.add(value);
    let result;
    if(array) {
      const length=descriptors.length.value;
      if(keys.length!==length+1)invalid();
      add(2+Math.max(0,length-1));result=[];
      for(let index=0;index<length;index++) {
        if(!own(descriptors,String(index)))invalid();
        result.push(visit(descriptors[index].value,depth+1));
      }
    } else {
      add(2+Math.max(0,keys.length-1));result=Object.create(null);
      for(const key of keys) { string(key);add(1);result[key]=visit(descriptors[key].value,depth+1); }
    }
    active.delete(value);return result;
  }
  try { return visit(input,0); } catch { invalid(); }
}
function closed(value,keys) {
  if(!isObject(value) || Object.keys(value).length!==keys.length ||
    keys.some(key=>!own(value,key)) || Object.keys(value).some(key=>!keys.includes(key)))invalid();
}
function uuid(value) { if(typeof value!=="string" || !UUID.test(value))invalid(); }
function hash(value) { if(typeof value!=="string" || !HASH.test(value))invalid(); }
function date(value) {
  if(typeof value!=="string" || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(value))invalid();
  const parsed=new Date(value);
  if(!Number.isFinite(parsed.getTime()) || parsed.toISOString()!==value)invalid();
}
function canonicalOrigin(value) {
  if(typeof value!=="string")invalid();
  try { const url=new URL(value);if(!["http:","https:"].includes(url.protocol)||url.origin!==value)invalid(); }
  catch { invalid(); }
}
function knownError(value,full) {
  if(value===null)return;
  closed(value,full?["code","message","retryable","details"]:["code","retryable"]);
  if(typeof value.code!=="string")invalid();
  let path;
  if(full) {
    if(!isObject(value.details) || Object.keys(value.details).some(key=>key!=="path"))invalid();
    if(own(value.details,"path")) { if(typeof value.details.path!=="string")invalid();path=value.details.path; }
  }
  const expected=auditFailure(null,value.code,path).error;
  if(expected.code!==value.code || expected.retryable!==value.retryable ||
    full&&(expected.message!==value.message || expected.details.path!==value.details.path))invalid();
}
function jobResult(value) {
  if(value===null)return;
  closed(value,["ephemeralAnalysisId","contentHash"]);uuid(value.ephemeralAnalysisId);hash(value.contentHash);
}
function receiptResult(value) {
  if(value===null)return;
  if(!isObject(value))invalid();
  if(value.kind==="job" || value.kind==="ack") {
    closed(value,["kind","jobId"]);uuid(value.jobId);
  } else if(value.kind==="ephemeral") {
    closed(value,["kind","jobId","ephemeralAnalysisId","contentHash"]);
    uuid(value.jobId);uuid(value.ephemeralAnalysisId);hash(value.contentHash);
  } else if(value.kind==="record") {
    closed(value,["kind","id","contentHash"]);uuid(value.id);hash(value.contentHash);
  } else if(value.kind==="site-policy") {
    closed(value,["kind","origin","enabled"]);canonicalOrigin(value.origin);if(typeof value.enabled!=="boolean")invalid();
  } else if(value.kind==="deleted") {
    closed(value,["kind","id"]);uuid(value.id);
  } else invalid();
}
function scope(value) {
  closed(value,["mode","regionNodeKey"]);
  if(value.mode==="page-inventory") { if(value.regionNodeKey!==null)invalid(); }
  else if(value.mode==="selected-region") {
    if(typeof value.regionNodeKey!=="string" || !/^[A-Za-z0-9_-]{1,96}$/.test(value.regionNodeKey))invalid();
  } else invalid();
}
function publicJob(value) {
  closed(value,JOB_FIELDS);uuid(value.id);uuid(value.requestId);
  if(value.kind!=="page-analysis" || !STATES.has(value.state) || !PHASES.has(value.phase))invalid();
  for(const key of ["createdAt","updatedAt","leaseExpiresAt"])date(value[key]);
  jobResult(value.result);knownError(value.error,false);
}
function publicReceipt(value) {
  closed(value,RECEIPT_FIELDS);uuid(value.requestId);
  if(!MUTATIONS.has(value.type) || !["pending","succeeded","failed"].includes(value.state))invalid();
  date(value.createdAt);date(value.expiresAt);if(value.jobId!==null)uuid(value.jobId);
  receiptResult(value.result);knownError(value.error,true);
}
function checkData(type,data) {
  if(type==="START_PAGE_ANALYSIS" || type==="START_OBSERVATION" || type==="DISCARD_OBSERVATION") {
    closed(data,["jobId"]);uuid(data.jobId);
  } else if (type==="OBSERVATION_CHUNK") {
    closed(data,["sequence","replayed"]);
    if (!Number.isSafeInteger(data.sequence) || data.sequence < 0 || typeof data.replayed !== "boolean") invalid();
  } else if (type==="MARK_OBSERVATION_CHECKPOINT") {
    closed(data,["id","resourceId","limitations"]);
    uuid(data.id);
    if (data.resourceId!==null) hash(data.resourceId);
    if (!Array.isArray(data.limitations) || data.limitations.some(code=>typeof code!=="string")) invalid();
  } else if (type==="GET_ACTIVE_OBSERVATION") {
    closed(data,["jobId"]);
    if (data.jobId!==null) uuid(data.jobId);
  } else if (["OBSERVATION_FINISH","STOP_OBSERVATION","GET_OBSERVATION_JOB"].includes(type)) {
    closed(data,["jobId","status","chunks","elapsedMs"]);
    uuid(data.jobId);
    if (!["recording","completed","interrupted","failed","cancelled","saved"].includes(data.status) ||
        !Number.isSafeInteger(data.chunks) || data.chunks < 0 ||
        !Number.isFinite(data.elapsedMs) || data.elapsedMs < 0 || data.elapsedMs > 60000) invalid();
  } else if(type==="ANALYSIS_HELLO") {
    if(!isObject(data))invalid();
    if(data.status==="terminal") { closed(data,["status","job"]);publicJob(data.job); }
    else {
      closed(data,["status","jobId","token","generation","trigger","analysisMode","documentSessionId","leaseExpiresAt","scope"]);
      if(data.status!=="running" || !Number.isSafeInteger(data.generation) || data.generation<1 ||
        !TRIGGERS.has(data.trigger) || !["manual","autorun"].includes(data.analysisMode) ||
        (data.analysisMode==="manual")!==(data.trigger==="manual"))invalid();
      uuid(data.jobId);uuid(data.token);uuid(data.documentSessionId);date(data.leaseExpiresAt);scope(data.scope);
    }
  } else if(type==="COMPLETE_ANALYSIS") {
    closed(data,["jobId","ephemeralAnalysisId","contentHash"]);uuid(data.jobId);uuid(data.ephemeralAnalysisId);hash(data.contentHash);
  } else if(type==="ABORT_ANALYSIS" || type==="CANCEL_JOB") {
    closed(data,["job"]);publicJob(data.job);
  } else if(type==="GET_JOB") {
    if(!isObject(data))invalid();
    if(data.kind==="job") { closed(data,["kind","job"]);publicJob(data.job); }
    else if(data.kind==="receipt") { closed(data,["kind","receipt"]);publicReceipt(data.receipt); }
    else invalid();
  } else if(type==="SET_ANALYSIS_SITE") {
    closed(data,["origin","enabled"]);canonicalOrigin(data.origin);if(typeof data.enabled!=="boolean")invalid();
  } else if(["SAVE_ANALYSIS","SAVE_OBSERVATION","SAVE_MOTION_ASSESSMENT","ACCEPT_MOTION_ASSESSMENT"].includes(type)) {
    closed(data,["id","contentHash"]);uuid(data.id);hash(data.contentHash);
  } else if(type==="DELETE_AUDIT_RECORD") {
    closed(data,["id"]);uuid(data.id);
  } else if(["GET_AUDIT_RECORD","GET_CURRENT_ANALYSIS","GET_OBSERVATION_SESSION","GET_MOTION_ASSESSMENT"].includes(type)) {
    closed(data,["record"]);if(!isObject(data.record))invalid();
  } else if(type==="LIST_AUDIT_RECORDS") {
    closed(data,["items","cursor"]);
    if(!Array.isArray(data.items) || data.items.some(item=>!isObject(item)))invalid();
    if(data.cursor!==null && (typeof data.cursor!=="string" || encoder.encode(data.cursor).byteLength>1024 ||
      /[\u0000-\u001f\u007f]/.test(data.cursor)))invalid();
  } else if (type==="LIST_OBSERVATION_SESSIONS") {
    closed(data,["items"]);
    if (!Array.isArray(data.items) || data.items.length > 100) invalid();
    for (const item of data.items) {
      closed(item,["id","createdAt","status","elapsedMs"]);
      uuid(item.id);
      date(item.createdAt);
      if (!["completed","interrupted","failed"].includes(item.status) ||
          !Number.isFinite(item.elapsedMs) || item.elapsedMs < 0 || item.elapsedMs > 60000) invalid();
    }
  } else if (type==="LIST_MOTION_ASSESSMENTS") {
    closed(data,["items"]);
    if (!Array.isArray(data.items) || data.items.length > 100) invalid();
    for (const item of data.items) {
      closed(item,["id","createdAt","decision"]);
      uuid(item.id);
      date(item.createdAt);
      if (!["draft","needs-evidence","accepted-scoped"].includes(item.decision)) invalid();
    }
  } else invalid();
}
function deepFreeze(value) {
  if(value!==null&&typeof value==="object") {
    for(const child of Object.values(value))deepFreeze(child);
    Object.freeze(value);
  }
  return value;
}

export function createAuditRouter(options) {
  try {
    if(!isObject(options))throw new RouterFault("BAD_MESSAGE");
    const extensionId=dataProperty(options,"extensionId"),controller=dataProperty(options,"controller");
    if(typeof extensionId!=="string")throw new RouterFault("BAD_MESSAGE");
    const supplied=dataProperty(options,"capabilities"),capabilities=Object.create(null);
    if(supplied!==undefined) {
      if(!isObject(supplied) || ![Object.prototype,null].includes(Object.getPrototypeOf(supplied)))throw new RouterFault("BAD_MESSAGE");
      const descriptors=Object.getOwnPropertyDescriptors(supplied);
      for(const key of Reflect.ownKeys(descriptors)) {
        if(typeof key!=="string" || !CAPABILITIES.has(key) || !own(descriptors[key],"value") ||
          !descriptors[key].enumerable)throw new RouterFault("BAD_MESSAGE");
        const handler=descriptors[key].value;
        if(handler!==null && handler!==undefined && typeof handler!=="function")throw new RouterFault("BAD_MESSAGE");
        if(typeof handler==="function")capabilities[key]=handler;
      }
    }
    const handlers=Object.create(null);
    for(const [type,name] of Object.entries(ROUTES)) {
      const method=dataProperty(controller,name);
      if(typeof method==="function")handlers[type]={handler:method,receiver:controller};
    }
    for(const [type,handler] of Object.entries(capabilities))handlers[type]={handler,receiver:undefined};
    let ready=null;
    const candidate=dataProperty(controller,"ready");
    if(candidate!==undefined && candidate!==null) {
      try {
        // Native Promise slots work across realms without reading a user-supplied then getter.
        Promise.prototype.then.call(candidate,()=>{},()=>{});
        ready=candidate; // Keep its rejection observable by dispatch.
      } catch { /* A missing/non-Promise ready dependency is not an executable controller. */ }
    }
    return Object.freeze({async dispatch(input,sender) {
      let requestId=null;
      try {
        const validation=validateAuditRequest(input);requestId=validation.requestId;
        const source=classifyAuditSender(sender,extensionId);
        if(!source.ok)return auditFailure(requestId,"UNAUTHORIZED_SENDER");
        if(!validation.ok)return auditFailure(requestId,validation.error.code,validation.error.details.path);
        const request=validation.request,denial=authorizeAuditType(request.type,source.actor);
        if(denial)return auditFailure(requestId,denial.code,denial.details.path);
        const selected=handlers[request.type];
        if(!selected || !ready)return auditFailure(requestId,"OPERATION_NOT_READY");
        const fingerprint=await requestFingerprint(request);
        const ctx=deepFreeze({request,actor:source.actor,fingerprint});
        await ready;
        const data=await Reflect.apply(selected.handler,selected.receiver,[ctx]);
        const response=responseCopy({ok:true,requestId,data}, request.type==="GET_OBSERVATION_SESSION");
        checkData(request.type,response.data);
        return response;
      } catch(error) { return mapError(requestId,error); }
    }});
  } catch(error) {
    if(error instanceof RouterFault)throw error;
    throw new RouterFault("BAD_MESSAGE");
  }
}
