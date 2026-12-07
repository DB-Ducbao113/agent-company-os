/* Audit protocol v1, A1: pure boundary helpers. No browser or storage dependencies. */
const encoder = new TextEncoder();
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const LOCAL = /^[A-Za-z0-9_-]{1,96}$/;
const BAD_KEYS = new Set(["__proto__","prototype","constructor"]);
const LEGACY_TYPES = new Set(["GET_CAPTURE","OPEN_STUDIO","OPEN_CAPTURE_WORKSPACE","GET_CAPTURE_WORKSPACE",
  "FOCUS_WORKSPACE_SOURCE","CANCEL_WORKSPACE_PICK","START_PICK","CAPTURE_PAGE","COMPLETE_CAPTURE","CANCEL_PICK",
  "EMBED_ASSETS","SAVE_MHTML","ACCEPT_REVIEW"]);
const A1_TYPES = new Set(["SET_ANALYSIS_SITE","START_PAGE_ANALYSIS","ANALYSIS_HELLO","COMPLETE_ANALYSIS","ABORT_ANALYSIS","GET_JOB","CANCEL_JOB","GET_CURRENT_ANALYSIS","SAVE_ANALYSIS","GET_AUDIT_RECORD","LIST_AUDIT_RECORDS","DELETE_AUDIT_RECORD"]);
const REVIEW_TYPES = new Set(["SAVE_MOTION_ASSESSMENT","ACCEPT_MOTION_ASSESSMENT","GET_MOTION_ASSESSMENT","LIST_MOTION_ASSESSMENTS"]);
const OBSERVATION_TYPES = new Set(["START_OBSERVATION","OBSERVATION_CHUNK","OBSERVATION_FINISH","STOP_OBSERVATION",
  "GET_OBSERVATION_JOB","SAVE_OBSERVATION","DISCARD_OBSERVATION","GET_OBSERVATION_SESSION","LIST_OBSERVATION_SESSIONS",
  "MARK_OBSERVATION_CHECKPOINT","GET_ACTIVE_OBSERVATION"]);
const CONTENT_TYPES = new Set(["ANALYSIS_HELLO","COMPLETE_ANALYSIS","ABORT_ANALYSIS","OBSERVATION_CHUNK","OBSERVATION_FINISH"]);
const BOTH_UI_TYPES = new Set(["SET_ANALYSIS_SITE","START_PAGE_ANALYSIS","GET_JOB","CANCEL_JOB","GET_CURRENT_ANALYSIS",
  "MARK_OBSERVATION_CHECKPOINT","GET_ACTIVE_OBSERVATION"]);
const STUDIO_TYPES = new Set(["SAVE_ANALYSIS","GET_AUDIT_RECORD","LIST_AUDIT_RECORDS","DELETE_AUDIT_RECORD",
  ...[...OBSERVATION_TYPES].filter(type => !CONTENT_TYPES.has(type)), ...REVIEW_TYPES]);
const TRIGGERS = new Set(["initial","mutation","resize","history","pageshow","resume","manual"]);
const ABORT_REASONS = new Set(["HIDDEN","DOM_CHANGED","VIEWPORT_CHANGED","TARGET_DETACHED","PAGEHIDE","NAVIGATED","DISABLED","PERMISSION_REVOKED","BUDGET_EXCEEDED","COLLECTOR_ERROR","SCANNER_UNAVAILABLE"]);
const KNOWN_FIELDS = new Set(["protocolVersion","requestId","type","payload","origin","enabled","tabId","regionNodeKey","documentSessionId","generation","trigger","manualGrant","jobId","token","analysisDraft","reason","ephemeralAnalysisId","kind","id","cursor","limit","url","tab","windowId","frameId","documentId","documentLifecycle","page","actorKey"]);
const ORDINARY = {bytes:256*1024,depth:32,nodes:50000,string:64*1024};
const COMPLETE = {bytes:1024*1024+4096,depth:34,nodes:50016,string:64*1024};
const DRAFT = {bytes:1024*1024,depth:32,nodes:50000,string:64*1024};
const ERRORS = {
  BAD_MESSAGE:["Invalid audit message.",false],
  UNSUPPORTED_PROTOCOL:["Unsupported audit protocol version.",false],
  UNSUPPORTED_AUDIT_FEATURE:["This audit feature is not supported in A1.",false],
  UNAUTHORIZED_SENDER:["The sender is not authorized for this operation.",false],
  STALE_DOCUMENT:["The source document is no longer current.",false],
  REQUEST_CONFLICT:["The request ID has already been used for another operation.",false],
  OPERATION_NOT_READY:["This audit operation is not ready.",true],
  ANALYSIS_BUSY:["An analysis is already active for this document.",true],
  ANALYSIS_THROTTLED:["Analysis must wait for its next permitted slot.",true],
  GENERATION_MISMATCH:["The analysis generation does not match.",false],
  PERMISSION_DENIED:["The required permission has not been granted.",false],
  PERMISSION_REVOKED:["The required permission has been revoked.",false],
  JOB_NOT_FOUND:["The requested audit job was not found.",false],
  JOB_CANCELLED:["The audit job has been cancelled.",false],
  JOB_INTERRUPTED:["The audit job has been interrupted.",false],
  STORAGE_LIMIT:["Audit storage is unavailable or full.",true],
  DB_BLOCKED:["The audit database is blocked.",true],
  INTERNAL_ERROR:["The audit operation could not be completed.",true],
  AUDIT_RESULT_EXPIRED:["The temporary audit result is no longer available.",false],
  AUDIT_RECORD_NOT_FOUND:["The saved analysis was not found.",false],
  AUDIT_IN_USE:["The saved analysis is referenced by another record.",false],
  OBSERVATION_SEQUENCE_GAP:["The observation is missing an earlier sample chunk.",true]
};
const own = (object,key) => Object.hasOwn(object,key);
const isObject = value => value !== null && typeof value === "object" && !Array.isArray(value);
const bytes = value => encoder.encode(value).byteLength;
function pointer(path,key) {
  const isIndex = typeof key === "number";
  const field = isIndex ? String(key) : !path.startsWith("/payload/analysisDraft") && KNOWN_FIELDS.has(key) ? key : "$key";
  return path + "/" + field.replace(/~/g,"~0").replace(/\//g,"~1");
}
function safeDiagnosticPath(path) {
  if (typeof path !== "string" || !path.startsWith("/")) return "";
  return path.slice(1).split("/").slice(0,36).map(segment => {
    const key = segment.replace(/~1/g,"/").replace(/~0/g,"~");
    const safe = KNOWN_FIELDS.has(key) || /^(0|[1-9][0-9]{0,4})$/.test(key) ? key : "$key";
    return "/" + safe.replace(/~/g,"~0").replace(/\//g,"~1");
  }).join("");
}
function validRequestId(input) {
  try {
    if (input === null || typeof input !== "object") return null;
    const descriptor = Object.getOwnPropertyDescriptor(input,"requestId");
    return descriptor && own(descriptor,"value") && typeof descriptor.value === "string" && UUID.test(descriptor.value) ? descriptor.value : null;
  } catch { return null; }
}
export function auditFailure(requestId,code,path) {
  const safeId = typeof requestId === "string" && UUID.test(requestId) ? requestId : null;
  const safeCode = typeof code === "string" && own(ERRORS,code) ? code : "INTERNAL_ERROR";
  const [message,retryable] = ERRORS[safeCode];
  const details = path === undefined ? {} : {path:safeDiagnosticPath(path)};
  return {ok:false,requestId:safeId,error:{code:safeCode,message,retryable,details}};
}
class ProtocolFault extends Error {
  constructor(code,path = "") {
    const error = auditFailure(null,code,path).error;
    super(error.message);
    this.name = "AuditProtocolError";
    this.code = error.code;
    this.path = error.details.path;
  }
}
function reject(path = "",code = "BAD_MESSAGE") { throw new ProtocolFault(code,path); }

/* Descriptor-first copy also counts actual JSON bytes before returning any data. */
function safeClone(input,limits,path = "") {
  const active = new WeakSet();
  let count = 0, size = 0;
  function add(amount,at) { size += amount; if (size > limits.bytes) reject(at); }
  function string(value,at) {
    if (bytes(value) > limits.string) reject(at);
    add(bytes(JSON.stringify(value)),at);
    return value;
  }
  function visit(value,at,depth) {
    if (++count > limits.nodes || depth > limits.depth) reject(at);
    if (value === null || typeof value === "boolean") { add(value === null ? 4 : value ? 4 : 5,at); return value; }
    if (typeof value === "number") {
      if (!Number.isFinite(value)) reject(at);
      add(bytes(JSON.stringify(value)),at); return value;
    }
    if (typeof value === "string") return string(value,at);
    if (typeof value !== "object" || active.has(value)) reject(at);
    const array = Array.isArray(value), prototype = Object.getPrototypeOf(value);
    if (array ? prototype !== Array.prototype : prototype !== Object.prototype && prototype !== null) reject(at);
    for (const key in value) if (!own(value,key)) reject(at);
    const descriptors = Object.getOwnPropertyDescriptors(value), keys = Reflect.ownKeys(descriptors);
    for (const key of keys) {
      if (typeof key !== "string" || BAD_KEYS.has(key)) reject(at);
      if (!own(descriptors[key],"value") || !descriptors[key].enumerable && !(array && key === "length")) reject(pointer(at,key));
    }
    active.add(value);
    let result;
    if (array) {
      const length = descriptors.length.value;
      if (keys.length !== length + 1) reject(at);
      result = [];
      add(2 + Math.max(0,length - 1),at);
      for (let index = 0; index < length; index++) {
        if (!own(descriptors,String(index))) reject(pointer(at,index));
        result.push(visit(descriptors[index].value,pointer(at,index),depth+1));
      }
    } else {
      result = Object.create(null);
      add(2 + Math.max(0,keys.length - 1),at);
      for (const key of keys) {
        string(key,pointer(at,key)); add(1,at);
        result[key] = visit(descriptors[key].value,pointer(at,key),depth+1);
      }
    }
    active.delete(value);
    return result;
  }
  try { return visit(input,path,0); }
  catch (error) { if (error instanceof ProtocolFault) throw error; reject(path); }
}
function closed(value,required,optional,path) {
  if (!isObject(value)) reject(path);
  for (const key of Object.keys(value)) if (!required.includes(key) && !optional.includes(key)) reject(pointer(path,key));
  for (const key of required) if (!own(value,key)) reject(pointer(path,key));
}
function uuid(value,path) { if (typeof value !== "string" || !UUID.test(value)) reject(path); }
function integer(value,path,minimum=0,maximum=Number.MAX_SAFE_INTEGER) {
  if (!Number.isSafeInteger(value) || value < minimum || value > maximum) reject(path);
}
function opaque(value,path,maxBytes,allowEmpty=false) {
  if (typeof value !== "string" || !allowEmpty && !value.length || bytes(value) > maxBytes || /[\u0000-\u001f\u007f]/.test(value)) reject(path);
}
function hasRawUserinfo(value) {
  const authority = /^[A-Za-z][A-Za-z0-9+.-]*:\/\/([^/?#]*)/.exec(value);
  return Boolean(authority && authority[1].includes("@"));
}
function sourceURL(value,originOnly=false) {
  if (typeof value !== "string" || !value || /[\s\\\u0000-\u001f\u007f]/.test(value) || !/^https?:\/\//i.test(value) || hasRawUserinfo(value)) return null;
  try {
    const url = new URL(value);
    if (!["http:","https:"].includes(url.protocol) || !url.hostname || url.username || url.password) return null;
    if (originOnly && (url.pathname !== "/" || url.search || url.hash)) return null;
    return url;
  } catch { return null; }
}
export function shouldRouteAudit(input) {
  try {
    if (!isObject(input) || ![Object.prototype,null].includes(Object.getPrototypeOf(input))) return true;
    const descriptors = Object.getOwnPropertyDescriptors(input);
    if (own(descriptors,"protocolVersion")) return true;
    for (const key of Reflect.ownKeys(descriptors)) {
      if (typeof key !== "string" || BAD_KEYS.has(key) || !own(descriptors[key],"value") || !descriptors[key].enumerable) return true;
    }
    for (const key in input) if (!own(input,key)) return true;
    const type = descriptors.type;
    return !type || !own(type,"value") || !LEGACY_TYPES.has(type.value);
  } catch { return true; }
}
function payloadShape(type,payload) {
  const path = "/payload";
  function recordRef(value, at) {
    closed(value,["id","contentHash"],[],at);
    uuid(value.id,at+"/id");
    if (typeof value.contentHash !== "string" || !/^[0-9a-f]{64}$/.test(value.contentHash)) reject(at);
  }
  if (type === "SAVE_MOTION_ASSESSMENT") {
    closed(payload,["referenceSessionRef","candidateSessionRef","pairs","reviewedBehavior","issues"],["supersedesRef"],path);
    recordRef(payload.referenceSessionRef,path+"/referenceSessionRef");
    recordRef(payload.candidateSessionRef,path+"/candidateSessionRef");
    if (Object.hasOwn(payload,"supersedesRef")) recordRef(payload.supersedesRef,path+"/supersedesRef");
    opaque(payload.reviewedBehavior,path+"/reviewedBehavior",1000,true);
    if (!payload.reviewedBehavior.trim() || !Array.isArray(payload.pairs) || !payload.pairs.length ||
        payload.pairs.length > 9 || !Array.isArray(payload.issues) || payload.issues.length > 30) reject(path);
    const used = new Set();
    for (const pair of payload.pairs) {
      closed(pair,["referenceCheckpointId","candidateCheckpointId","notes"],[],path+"/pairs");
      uuid(pair.referenceCheckpointId,path+"/pairs/referenceCheckpointId");
      uuid(pair.candidateCheckpointId,path+"/pairs/candidateCheckpointId");
      opaque(pair.notes,path+"/pairs/notes",1000,true);
      const key=pair.referenceCheckpointId+":"+pair.candidateCheckpointId;
      if (used.has(key)) reject(path+"/pairs");
      used.add(key);
    }
    for (const issue of payload.issues) {
      closed(issue,["severity","message"],[],path+"/issues");
      if (!["note","critical"].includes(issue.severity)) reject(path+"/issues");
      opaque(issue.message,path+"/issues/message",1000,true);
    }
  } else if (type === "ACCEPT_MOTION_ASSESSMENT") {
    closed(payload,["assessmentRef","localRunConfirmed","limitationsAcknowledged"],[],path);
    recordRef(payload.assessmentRef,path+"/assessmentRef");
    if (payload.localRunConfirmed !== true || payload.limitationsAcknowledged !== true) reject(path);
  } else if (type === "GET_MOTION_ASSESSMENT" || type === "LIST_MOTION_ASSESSMENTS") {
    const key = type === "GET_MOTION_ASSESSMENT" ? "id" : "sessionId";
    closed(payload,[key],[],path);
    uuid(payload[key],pointer(path,key));
  } else if (type === "START_OBSERVATION") {
    closed(payload,["analysisRef","targetNodeKeys"],["durationMs"],path);
    recordRef(payload.analysisRef,path+"/analysisRef");
    if (!Array.isArray(payload.targetNodeKeys) || !payload.targetNodeKeys.length || payload.targetNodeKeys.length > 50 ||
        payload.targetNodeKeys.some(key => typeof key !== "string" || !LOCAL.test(key)) ||
        new Set(payload.targetNodeKeys).size !== payload.targetNodeKeys.length) reject(path);
    if (own(payload,"durationMs")) integer(payload.durationMs,path+"/durationMs",1,60000);
  } else if (type === "OBSERVATION_CHUNK" || type === "OBSERVATION_FINISH") {
    const chunk = type === "OBSERVATION_CHUNK";
    closed(payload,["jobId","token",...(chunk ? ["sequence","chunk"] : ["status","elapsedMs","limitations"])],[],path);
    uuid(payload.jobId,path+"/jobId");
    uuid(payload.token,path+"/token");
    if (chunk) {
      integer(payload.sequence,path+"/sequence",0);
      if (!isObject(payload.chunk)) reject(path+"/chunk");
    } else if (!["completed","interrupted","failed","cancelled"].includes(payload.status) ||
        !Number.isFinite(payload.elapsedMs) || payload.elapsedMs < 0 || payload.elapsedMs > 60000 ||
        !Array.isArray(payload.limitations) || payload.limitations.length > 32 ||
        payload.limitations.some(code => typeof code !== "string" || !/^[A-Z][A-Z0-9_]{0,63}$/.test(code))) reject(path);
  } else if (type === "MARK_OBSERVATION_CHECKPOINT") {
    closed(payload,["jobId","label","image"],[],path);
    uuid(payload.jobId,path+"/jobId");
    if (typeof payload.label !== "string" || !payload.label.trim() || payload.label.length > 80 ||
        /[\u0000-\u001f\u007f]/.test(payload.label) || typeof payload.image !== "boolean") reject(path);
  } else if (type === "GET_ACTIVE_OBSERVATION") {
    closed(payload,["tabId"],[],path);
    integer(payload.tabId,path+"/tabId");
  } else if (type === "LIST_OBSERVATION_SESSIONS") {
    closed(payload,["analysisId"],[],path);
    uuid(payload.analysisId,path+"/analysisId");
  } else if (OBSERVATION_TYPES.has(type)) {
    const action = type === "STOP_OBSERVATION";
    closed(payload,action ? ["jobId","action"] : ["jobId"],[],path);
    uuid(payload.jobId,path+"/jobId");
    if (action && !["pause","resume","stop","cancel"].includes(payload.action)) reject(path+"/action");
  } else if (type === "SET_ANALYSIS_SITE") {
    closed(payload,["origin","enabled"],[],path);
    if (!sourceURL(payload.origin,true)) reject("/payload/origin");
    if (typeof payload.enabled !== "boolean") reject("/payload/enabled");
  } else if (type === "START_PAGE_ANALYSIS") {
    closed(payload,[],["tabId","regionNodeKey"],path);
    if (own(payload,"tabId")) integer(payload.tabId,"/payload/tabId");
    if (own(payload,"regionNodeKey") && (typeof payload.regionNodeKey !== "string" || !LOCAL.test(payload.regionNodeKey))) reject("/payload/regionNodeKey");
  } else if (type === "ANALYSIS_HELLO") {
    closed(payload,["documentSessionId","generation","trigger"],["manualGrant"],path);
    uuid(payload.documentSessionId,"/payload/documentSessionId");
    integer(payload.generation,"/payload/generation",1);
    if (!TRIGGERS.has(payload.trigger)) reject("/payload/trigger");
    if (own(payload,"manualGrant")) {
      uuid(payload.manualGrant,"/payload/manualGrant");
      if (payload.trigger !== "manual") reject("/payload/trigger");
    } else if (payload.trigger === "manual") reject("/payload/manualGrant");
  } else if (type === "COMPLETE_ANALYSIS") {
    closed(payload,["jobId","token","analysisDraft"],[],path);
    uuid(payload.jobId,"/payload/jobId"); uuid(payload.token,"/payload/token");
    if (!isObject(payload.analysisDraft)) reject("/payload/analysisDraft");
    // Domain projection/claim/reference/current-generation validation belongs to its owner.
    safeClone(payload.analysisDraft,DRAFT,"/payload/analysisDraft");
  } else if (type === "ABORT_ANALYSIS") {
    closed(payload,["jobId","token","reason"],[],path);
    uuid(payload.jobId,"/payload/jobId"); uuid(payload.token,"/payload/token");
    if (!ABORT_REASONS.has(payload.reason)) reject("/payload/reason");
  } else if (type === "GET_JOB") {
    closed(payload,[],["jobId","requestId"],path);
    if (Number(own(payload,"jobId")) + Number(own(payload,"requestId")) !== 1) reject(path);
    const key = own(payload,"jobId") ? "jobId" : "requestId";
    uuid(payload[key],pointer(path,key));
  } else if (type === "CANCEL_JOB") {
    closed(payload,["jobId"],[],path); uuid(payload.jobId,"/payload/jobId");
  } else if (type === "GET_CURRENT_ANALYSIS") {
    closed(payload,["tabId"],[],path); integer(payload.tabId,"/payload/tabId");
  } else if (type === "SAVE_ANALYSIS") {
    closed(payload,["ephemeralAnalysisId"],[],path); uuid(payload.ephemeralAnalysisId,"/payload/ephemeralAnalysisId");
  } else if (["GET_AUDIT_RECORD","DELETE_AUDIT_RECORD","LIST_AUDIT_RECORDS"].includes(type)) {
    const list = type === "LIST_AUDIT_RECORDS";
    closed(payload,list ? ["kind"] : ["kind","id"],list ? ["cursor","limit"] : [],path);
    if (["observation","motion-assessment"].includes(payload.kind)) reject("/payload/kind","UNSUPPORTED_AUDIT_FEATURE");
    if (payload.kind !== "analysis") reject("/payload/kind");
    if (list) {
      if (own(payload,"limit")) integer(payload.limit,"/payload/limit",1,100);
      if (own(payload,"cursor")) opaque(payload.cursor,"/payload/cursor",1024,true);
    } else uuid(payload.id,"/payload/id");
  }
}
export function validateAuditRequest(input) {
  const requestId = validRequestId(input);
  try {
    const typeDescriptor = input !== null && typeof input === "object" ? Object.getOwnPropertyDescriptor(input,"type") : null;
    const complete = typeDescriptor && own(typeDescriptor,"value") && typeDescriptor.value === "COMPLETE_ANALYSIS";
    const request = safeClone(input,complete ? COMPLETE : ORDINARY);
    closed(request,["protocolVersion","requestId","type","payload"],[],"");
    if (request.protocolVersion !== 1) reject("/protocolVersion","UNSUPPORTED_PROTOCOL");
    uuid(request.requestId,"/requestId");
    if (typeof request.type !== "string" ||
        !A1_TYPES.has(request.type) && !OBSERVATION_TYPES.has(request.type) && !REVIEW_TYPES.has(request.type)) reject("/type");
    payloadShape(request.type,request.payload);
    return {ok:true,request,requestId:request.requestId,error:null};
  } catch (error) {
    const failure = auditFailure(requestId,error instanceof ProtocolFault ? error.code : "BAD_MESSAGE",error instanceof ProtocolFault ? error.path : "");
    return {ok:false,request:null,requestId:failure.requestId,error:failure.error};
  }
}

function browserDocumentId(value) {
  return typeof value === "string" && /^[\x20-\x7e]{1,128}$/.test(value);
}
function unauthorized() { return {ok:false,actor:null,error:auditFailure(null,"UNAUTHORIZED_SENDER").error}; }
export function classifyAuditSender(input,extensionId) {
  try {
    if (typeof extensionId !== "string" || !/^[A-Za-z0-9_-]{1,128}$/.test(extensionId)) return unauthorized();
    const sender = safeClone(input,ORDINARY);
    if (!isObject(sender) || sender.id !== extensionId || typeof sender.url !== "string" ||
        !sender.url || /[\s\\\u0000-\u001f\u007f]/.test(sender.url)) return unauthorized();
    if (own(sender,"documentLifecycle") && sender.documentLifecycle !== "active") return unauthorized();
    let url;
    try { url = new URL(sender.url); } catch { return unauthorized(); }
    if (url.protocol === "chrome-extension:") {
      const validQuery = !url.search || url.pathname === "/studio.html" && url.search === "?panel";
      if (hasRawUserinfo(sender.url) || url.hostname !== extensionId || url.username || url.password || url.port || !validQuery ||
          !["/popup.html","/studio.html"].includes(url.pathname) ||
          url.pathname === "/popup.html" && url.hash ||
          own(sender,"frameId") && sender.frameId !== 0 ||
          own(sender,"origin") && sender.origin !== "chrome-extension://" + extensionId) return unauthorized();
      return {ok:true,actor:{kind:"ui",page:url.pathname === "/popup.html" ? "popup" : "studio",actorKey:"ui"},error:null};
    }
    const remote = sourceURL(sender.url);
    if (!remote || !isObject(sender.tab) || !Number.isSafeInteger(sender.tab.id) || sender.tab.id < 0 ||
        !Number.isSafeInteger(sender.tab.windowId) || sender.tab.windowId < 0 ||
        sender.frameId !== 0 || !browserDocumentId(sender.documentId)) return unauthorized();
    if (own(sender,"origin")) {
      const origin = sourceURL(sender.origin,true);
      if (!origin || origin.origin !== remote.origin) return unauthorized();
    }
    const actor = {kind:"content",tabId:sender.tab.id,windowId:sender.tab.windowId,
      documentId:sender.documentId,origin:remote.origin,
      actorKey:"content:" + sender.tab.id + ":" + sender.documentId};
    return {ok:true,actor,error:null};
  } catch { return unauthorized(); }
}
function checkedActor(input) {
  const actor = safeClone(input,ORDINARY);
  if (!isObject(actor)) reject("","UNAUTHORIZED_SENDER");
  if (actor.kind === "ui") {
    closed(actor,["kind","page","actorKey"],[],"");
    if (!["popup","studio"].includes(actor.page) || actor.actorKey !== "ui") reject("","UNAUTHORIZED_SENDER");
  } else if (actor.kind === "content") {
    closed(actor,["kind","tabId","windowId","documentId","origin","actorKey"],[],"");
    if (!Number.isSafeInteger(actor.tabId) || actor.tabId < 0 ||
        !Number.isSafeInteger(actor.windowId) || actor.windowId < 0 || !browserDocumentId(actor.documentId)) reject("","UNAUTHORIZED_SENDER");
    const origin = sourceURL(actor.origin,true);
    if (!origin || origin.origin !== actor.origin || actor.actorKey !== "content:" + actor.tabId + ":" + actor.documentId) reject("","UNAUTHORIZED_SENDER");
  } else reject("","UNAUTHORIZED_SENDER");
  return actor;
}
export function authorizeAuditType(type,inputActor) {
  let actor;
  try { actor = checkedActor(inputActor); } catch { return auditFailure(null,"UNAUTHORIZED_SENDER").error; }
  if (!A1_TYPES.has(type) && !OBSERVATION_TYPES.has(type) && !REVIEW_TYPES.has(type)) return auditFailure(null,"BAD_MESSAGE").error;
  const allowed = actor.kind === "content" ? CONTENT_TYPES.has(type) :
    BOTH_UI_TYPES.has(type) || actor.page === "studio" && STUDIO_TYPES.has(type);
  return allowed ? null : auditFailure(null,"UNAUTHORIZED_SENDER").error;
}
function canonical(value) {
  if (Array.isArray(value)) return "[" + value.map(canonical).join(",") + "]";
  if (isObject(value)) return "{" + Object.keys(value).sort().map(key=>JSON.stringify(key)+":"+canonical(value[key])).join(",") + "}";
  return JSON.stringify(value);
}
export async function requestFingerprint(input) {
  const validation = validateAuditRequest(input);
  if (!validation.ok) throw new ProtocolFault(validation.error.code,validation.error.details.path);
  const snapshot = validation.request;
  const data = encoder.encode(canonical({type:snapshot.type,payload:snapshot.payload}));
  try {
    const digest = await globalThis.crypto.subtle.digest("SHA-256",data);
    return Array.from(new Uint8Array(digest),byte=>byte.toString(16).padStart(2,"0")).join("");
  } catch { throw new ProtocolFault("INTERNAL_ERROR"); }
}
