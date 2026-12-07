import {auditFailure} from "./protocol.js";

const PREFIX="rlAuditControl:v1:";
const UUID=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const encoder=new TextEncoder();
const nativeDOMExceptionName=typeof DOMException==="function"?
  Object.getOwnPropertyDescriptor(DOMException.prototype,"name")?.get:null;
const phases=new Set(["reservation","binding"]);
const triggers=new Set(["initial","mutation","resize","history","pageshow","resume","manual"]);
const controlKeys=["tabId","windowId","documentId","origin","documentSessionId","generation","autoCount","lastStartedAt","activeJobId"];
const grantKeys=["grant","jobId","tabId","windowId","documentId","expectedOrigin","generation","scope","issuedAt","expiresAt","consumedBy"];
const tokenKeys=["jobId","token","tabId","windowId","documentId","documentSessionId","expectedOrigin","analysisMode","generation","trigger","leaseExpiresAt","scope"];
const mutexes=new WeakMap();
const own=(value,key)=>Object.hasOwn(value,key);
const plain=value=>value!==null&&typeof value==="object"&&!Array.isArray(value)&&
  [Object.prototype,null].includes(Object.getPrototypeOf(value));

class SessionError extends Error {
  constructor(code) {
    const safe=auditFailure(null,code).error;
    super(safe.message);this.name="AuditSessionError";this.code=safe.code;
    this.retryable=safe.retryable;this.details=Object.freeze(safe.details);
  }
}
const fail=code=>{throw new SessionError(code);};
function nativeFailure(error) {
  let name;
  // The intrinsic WebIDL getter checks its native brand without reading an arbitrary .name getter.
  if(nativeDOMExceptionName)try{name=Reflect.apply(nativeDOMExceptionName,error,[]);}catch{}
  if(name===undefined)try {
    const descriptor=Object.getOwnPropertyDescriptor(error,"name");
    if(descriptor&&own(descriptor,"value"))name=descriptor.value;
  }catch { /* Native error details never become diagnostics. */ }
  return new SessionError(name==="QuotaExceededError"?"STORAGE_LIMIT":"INTERNAL_ERROR");
}
function safeCopy(input,code) {
  const active=new Set();let nodes=0,bytes=0;
  function add(count){bytes+=count;if(bytes>256*1024)fail(code);}
  function string(value){if(encoder.encode(value).length>65536)fail(code);add(encoder.encode(JSON.stringify(value)).length);return value;}
  function visit(value,depth) {
    if(++nodes>50000||depth>32)fail(code);
    if(value===null||typeof value==="boolean"){add(value===null?4:value?4:5);return value;}
    if(typeof value==="string")return string(value);
    if(typeof value==="number"){if(!Number.isFinite(value))fail(code);add(JSON.stringify(value).length);return value;}
    if(!plain(value)||active.has(value))fail(code);
    const descriptors=Object.getOwnPropertyDescriptors(value),keys=Reflect.ownKeys(descriptors);
    for(const key in value)if(!own(value,key))fail(code);
    for(const key of keys)if(typeof key!=="string"||["__proto__","prototype","constructor"].includes(key)||
      !own(descriptors[key],"value")||!descriptors[key].enumerable)fail(code);
    active.add(value);const result=Object.create(null);add(2+Math.max(0,keys.length-1));
    for(const key of keys){string(key);add(1);result[key]=visit(descriptors[key].value,depth+1);}
    active.delete(value);return result;
  }
  try{return visit(input,0);}catch(error){if(error instanceof SessionError)throw error;fail(code);}
}
function closed(value,keys,code){if(!plain(value)||Object.keys(value).length!==keys.length||keys.some(key=>!own(value,key)))fail(code);}
function uuid(value,code){if(typeof value!=="string"||!UUID.test(value))fail(code);}
function integer(value,code,min=0){if(!Number.isSafeInteger(value)||value<min)fail(code);}
function documentId(value,code){if(typeof value!=="string"||value.length<1||value.length>128||/[^\x20-\x7e]/.test(value))fail(code);}
function date(value,code){
  if(typeof value!=="string"||!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(value))fail(code);
  const parsed=new Date(value);if(!Number.isFinite(parsed.getTime())||parsed.toISOString()!==value)fail(code);return parsed.getTime();
}
function origin(value,code){
  if(typeof value!=="string")fail(code);
  try{const parsed=new URL(value);if(!["http:","https:"].includes(parsed.protocol)||parsed.origin!==value||
    !parsed.hostname||parsed.hostname.includes("*")||parsed.username||parsed.password)fail(code);}
  catch(error){if(error instanceof SessionError)throw error;fail(code);}
}
function scope(value,code){
  closed(value,["mode","regionNodeKey"],code);
  if(value.mode==="page-inventory"){if(value.regionNodeKey!==null)fail(code);}
  else if(value.mode==="selected-region"){
    if(typeof value.regionNodeKey!=="string"||!/^[A-Za-z0-9_-]{1,96}$/.test(value.regionNodeKey))fail(code);
  }else fail(code);
}
function freeze(value){if(plain(value)||Array.isArray(value)){for(const child of Object.values(value))freeze(child);Object.freeze(value);}return value;}
function slotBytes(value){
  function sorted(entry){if(!plain(entry))return entry;return Object.fromEntries(Object.keys(entry).sort().map(key=>[key,sorted(entry[key])]));}
  return JSON.stringify(sorted(value));
}
function sameScope(left,right){return left.mode===right.mode&&left.regionNodeKey===right.regionNodeKey;}
function validateSlot(input,code) {
  const slot=safeCopy(input,code);closed(slot,["version","jobId","phase","control","grant","token"],code);
  if(slot.version!==1||!phases.has(slot.phase))fail(code);uuid(slot.jobId,code);
  const c=slot.control;closed(c,controlKeys,code);
  integer(c.tabId,code);integer(c.windowId,code);documentId(c.documentId,code);origin(c.origin,code);
  if(c.documentSessionId!==null)uuid(c.documentSessionId,code);
  integer(c.generation,code);integer(c.autoCount,code);if(c.autoCount>10)fail(code);
  if(c.lastStartedAt!==null)date(c.lastStartedAt,code);if(c.activeJobId!==null)uuid(c.activeJobId,code);
  if(c.activeJobId!==slot.jobId)fail(code);
  function matches(binding){
    if(binding.jobId!==slot.jobId||binding.tabId!==c.tabId||binding.windowId!==c.windowId||
      binding.documentId!==c.documentId||binding.expectedOrigin!==c.origin||binding.generation!==c.generation)fail(code);
  }
  let grant=null,token=null;
  if(slot.grant!==null){
    grant=slot.grant;closed(grant,grantKeys,code);uuid(grant.grant,code);uuid(grant.jobId,code);
    integer(grant.tabId,code);integer(grant.windowId,code);documentId(grant.documentId,code);origin(grant.expectedOrigin,code);
    integer(grant.generation,code,1);scope(grant.scope,code);
    if(date(grant.expiresAt,code)-date(grant.issuedAt,code)!==10000)fail(code);matches(grant);
    if(grant.consumedBy!==null){
      closed(grant.consumedBy,["documentSessionId","helloRequestId"],code);
      uuid(grant.consumedBy.documentSessionId,code);uuid(grant.consumedBy.helloRequestId,code);
    }
  }
  if(slot.token!==null){
    token=slot.token;closed(token,tokenKeys,code);uuid(token.jobId,code);uuid(token.token,code);
    integer(token.tabId,code);integer(token.windowId,code);documentId(token.documentId,code);uuid(token.documentSessionId,code);
    origin(token.expectedOrigin,code);integer(token.generation,code,1);scope(token.scope,code);matches(token);
    if(!["manual","autorun"].includes(token.analysisMode)||!triggers.has(token.trigger)||
      (token.analysisMode==="manual")!==(token.trigger==="manual"))fail(code);
    if(c.documentSessionId!==token.documentSessionId||date(token.leaseExpiresAt,code)-date(c.lastStartedAt,code)!==5000)fail(code);
  }
  if(slot.phase==="reservation"){
    if(!grant||token||grant.consumedBy!==null||c.lastStartedAt!==grant.issuedAt)fail(code);
  }else{
    if(!token)fail(code);
    if(token.analysisMode==="manual"){
      if(!grant||!grant.consumedBy||grant.consumedBy.documentSessionId!==token.documentSessionId||
        !sameScope(grant.scope,token.scope)||date(c.lastStartedAt,code)<date(grant.issuedAt,code)||
        date(c.lastStartedAt,code)>=date(grant.expiresAt,code))fail(code);
    }else if(grant!==null)fail(code);
  }
  return freeze(slot);
}
function keyFor(jobId,phase){return PREFIX+jobId+":"+phase;}
function target(input) {
  const copy=safeCopy(input,"BAD_MESSAGE");closed(copy,["jobId","phase"],"BAD_MESSAGE");
  uuid(copy.jobId,"BAD_MESSAGE");if(!phases.has(copy.phase))fail("BAD_MESSAGE");return copy;
}
function stored(value,key){
  const slot=validateSlot(value,"INTERNAL_ERROR");
  if(keyFor(slot.jobId,slot.phase)!==key)fail("INTERNAL_ERROR");return slot;
}

/** Private immutable slots. No Chrome access occurs until initialize(). */
export function createChromeAuditSession({chromeApi}={}) {
  let initialized=false,initialization=null;
  let queues;
  if(chromeApi!==null&&["object","function"].includes(typeof chromeApi)){
    queues=mutexes.get(chromeApi);if(!queues){queues=new Map();mutexes.set(chromeApi,queues);}
  }else queues=new Map();
  function ready(){if(!initialized)fail("OPERATION_NOT_READY");}
  async function invoke(operation){try{return await operation();}catch(error){if(error instanceof SessionError)throw error;throw nativeFailure(error);}}
  function serialize(key,operation){
    const preceding=queues.get(key)||Promise.resolve();
    const pending=preceding.then(operation,operation);
    const settled=pending.then(()=>{},()=>{});queues.set(key,settled);
    settled.then(()=>{if(queues.get(key)===settled)queues.delete(key);});
    return pending;
  }
  function initialize(){
    if(!initialization){
      initialization=invoke(async()=>{
        await chromeApi.storage.session.setAccessLevel({accessLevel:"TRUSTED_CONTEXTS"});initialized=true;
      });
      initialization.catch(()=>{}); // Keep original failure for callers without an unattended rejection.
    }
    return initialization;
  }
  async function listOwn(){
    ready();
    const result=await invoke(()=>chromeApi.storage.session.get(null));
    try{
      if(!plain(result))fail("INTERNAL_ERROR");
      const descriptors=Object.getOwnPropertyDescriptors(result),slots=[];
      for(const key of Reflect.ownKeys(descriptors).filter(key=>typeof key==="string"&&key.startsWith(PREFIX)).sort()){
        const descriptor=descriptors[key];
        if(!own(descriptor,"value")||!descriptor.enumerable)fail("INTERNAL_ERROR");
        slots.push(stored(descriptor.value,key));
      }
      return freeze(slots);
    }catch(error){if(error instanceof SessionError)throw error;fail("INTERNAL_ERROR");}
  }
  async function put(input){
    const slot=validateSlot(input,"BAD_MESSAGE"),key=keyFor(slot.jobId,slot.phase),bytes=slotBytes(slot);ready();
    return serialize(key,async()=>{
      const result=await invoke(()=>chromeApi.storage.session.get(key));
      try{
        if(!plain(result))fail("INTERNAL_ERROR");
        const descriptor=Object.getOwnPropertyDescriptor(result,key);
        if(descriptor){
          if(!own(descriptor,"value")||!descriptor.enumerable)fail("INTERNAL_ERROR");
          if(slotBytes(stored(descriptor.value,key))!==bytes)fail("REQUEST_CONFLICT");
          return;
        }
      }catch(error){if(error instanceof SessionError)throw error;fail("INTERNAL_ERROR");}
      await invoke(()=>chromeApi.storage.session.set({[key]:slot}));
    });
  }
  async function removeExact(input){
    const value=target(input),key=keyFor(value.jobId,value.phase);ready();
    return serialize(key,async()=>{
      const result=await invoke(()=>chromeApi.storage.session.get(key));
      try{
        if(!plain(result))fail("INTERNAL_ERROR");
        const descriptor=Object.getOwnPropertyDescriptor(result,key);
        if(!descriptor)return;
        if(!own(descriptor,"value")||!descriptor.enumerable)fail("INTERNAL_ERROR");
        stored(descriptor.value,key);
      }catch(error){if(error instanceof SessionError)throw error;fail("INTERNAL_ERROR");}
      await invoke(()=>chromeApi.storage.session.remove(key));
    });
  }
  return Object.freeze({initialize,listOwn,put,removeExact});
}
