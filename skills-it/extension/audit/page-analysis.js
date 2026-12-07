/* PageAnalysis v1, A1: pure data boundary. No browser, storage or network access. */
const MAX_BYTES = 1024 * 1024;
const MAX_STRING = 64 * 1024;
const MAX_NODES = 50000;
const MAX_DEPTH = 32;
const BAD_KEYS = new Set(["__proto__", "prototype", "constructor"]);
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const HASH = /^[0-9a-f]{64}$/;
const LOCAL = /^[A-Za-z0-9_-]{1,96}$/;
const CODE = /^[A-Z][A-Z0-9_]{0,95}$/;
const AUDIT_KEY = /^[A-Za-z0-9_.-]{1,96}$/;
const encoder = new TextEncoder();

export class AuditDataError extends Error {
  constructor(code, path = "") {
    const safePath = diagnosticPath(path);
    super(code + " at " + (safePath || "/"));
    this.name = "AuditDataError";
    this.code = code;
    this.path = safePath;
  }
}
function fail(code, path) { throw new AuditDataError(code, path); }
function pointer(path, key) {
  // Numeric object keys are dynamic keys; only actual array indexes arrive as numbers.
  if (typeof key === "number") return path + "/" + key;
  const segment = /^(0|[1-9][0-9]*)$/.test(key) ? "$key" : key;
  return path + "/" + (/[~/]/.test(segment) ? segment.replace(/~/g, "~0").replace(/\//g, "~1") : segment);
}
function own(object, key) { return Object.hasOwn(object, key); }
function object(value) { return value !== null && typeof value === "object" && !Array.isArray(value); }
function textBytes(value) { return encoder.encode(value).byteLength; }

/* Inspect descriptors before values. In particular, never stringify caller objects. */
function safeCopy(input, allowNonFinite = false, maxBytes = MAX_BYTES, maxNodes = MAX_NODES) {
  const active = new WeakSet();
  let nodes = 0, bytes = 0;
  function addBytes(count, path) {
    bytes += count;
    if (bytes > maxBytes) fail("LIMIT_EXCEEDED", path);
  }
  function string(value, path) {
    // Printable ASCII without quotes or backslashes has no UTF-8 or JSON expansion.
    const simple = /^[\x20-\x21\x23-\x5b\x5d-\x7e]*$/.test(value);
    const bytes = simple ? value.length : textBytes(value);
    if (bytes > MAX_STRING) fail("LIMIT_EXCEEDED", path);
    addBytes(simple ? bytes + 2 : textBytes(JSON.stringify(value)), path);
    return value;
  }
  function visit(value, path, depth) {
    if (depth > MAX_DEPTH || ++nodes > maxNodes) fail("LIMIT_EXCEEDED", path);
    if (value === null || typeof value === "boolean") {
      addBytes(value === null ? 4 : value ? 4 : 5, path);
      return value;
    }
    if (typeof value === "string") return string(value, path);
    if (typeof value === "number") {
      if (!Number.isFinite(value)) {
        if (!allowNonFinite) fail("INVALID_SHAPE", path);
        const tag = {kind:"non-finite", value:Number.isNaN(value) ? "nan" : value > 0 ? "positive-infinity" : "negative-infinity"};
        addBytes(textBytes(JSON.stringify(tag)), path);
        return tag;
      }
      addBytes(JSON.stringify(value).length, path);
      return value;
    }
    if (typeof value !== "object") fail("UNSAFE_INPUT", path);
    if (active.has(value)) fail("UNSAFE_INPUT", path);
    const proto = Object.getPrototypeOf(value);
    const isArray = Array.isArray(value);
    if (isArray ? proto !== Array.prototype : proto !== Object.prototype && proto !== null) fail("UNSAFE_INPUT", path);
    for (const key in value) {
      if (!own(value, key)) fail("UNSAFE_INPUT", path);
    }
    const descriptors = Object.getOwnPropertyDescriptors(value);
    const keys = Reflect.ownKeys(descriptors);
    for (const key of keys) {
      if (typeof key !== "string") fail("UNSAFE_INPUT", path);
      if (BAD_KEYS.has(key)) fail("UNSAFE_INPUT", pointer(path, key));
      if (!own(descriptors[key], "value")) fail("UNSAFE_INPUT", pointer(path, key));
    }
    active.add(value);
    let result;
    if (isArray) {
      const length = descriptors.length.value;
      if (keys.length !== length + 1) fail("UNSAFE_INPUT", path);
      result = [];
      addBytes(2 + Math.max(0, length - 1), path);
      for (let index = 0; index < length; index++) {
        if (!own(descriptors, String(index))) fail("UNSAFE_INPUT", pointer(path, index));
        result.push(visit(descriptors[index].value, pointer(path, index), depth + 1));
      }
    } else {
      result = Object.create(null);
      addBytes(2 + Math.max(0, keys.length - 1), path);
      for (const key of keys) {
        string(key, pointer(path, key));
        addBytes(1, path);
        result[key] = visit(descriptors[key].value, pointer(path, key), depth + 1);
      }
    }
    active.delete(value);
    return result;
  }
  try { return visit(input, "", 0); }
  catch (error) {
    if (error instanceof AuditDataError) throw error;
    fail("UNSAFE_INPUT","");
  }
}
function closed(value, keys, path) {
  if (!object(value)) fail("INVALID_SHAPE", path);
  for (const key of Object.keys(value)) if (!keys.includes(key)) fail("INVALID_SHAPE", pointer(path, key));
  for (const key of keys) if (!own(value, key)) fail("INVALID_SHAPE", pointer(path, key));
}
function requiredString(value, path, pattern = null, max = null) {
  if (typeof value !== "string" || !value.length || (max !== null && value.length > max) || (pattern && !pattern.test(value))) fail("INVALID_SHAPE", path);
}
function finite(value, path, minimum = -Infinity, integer = false) {
  if (typeof value !== "number" || !Number.isFinite(value) || value < minimum || (integer && !Number.isSafeInteger(value))) fail("INVALID_SHAPE", path);
}
function positive(value, path, integer = false) {
  finite(value, path, 0, integer);
  if (value === 0) fail("INVALID_SHAPE", path);
}
function enumeration(value, values, path) { if (!values.includes(value)) fail("INVALID_SHAPE", path); }
function array(value, path) { if (!Array.isArray(value)) fail("INVALID_SHAPE", path); }
function uniqueStrings(value, path, pattern = null) {
  array(value, path);
  const seen = new Set();
  value.forEach((entry, index) => {
    requiredString(entry, pointer(path, index), pattern);
    if (seen.has(entry)) fail("INVALID_SHAPE", pointer(path, index));
    seen.add(entry);
  });
}
function date(value, path) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(value)) fail("INVALID_SHAPE", path);
  const parsed = new Date(value);
  if (!Number.isFinite(parsed.getTime()) || parsed.toISOString() !== value) fail("INVALID_SHAPE", path);
}
function auditValue(value, path) {
  if (value === null || typeof value === "boolean" || typeof value === "string") return;
  if (typeof value === "number") { finite(value, path); return; }
  if (Array.isArray(value)) { value.forEach((entry, index) => auditValue(entry, pointer(path, index))); return; }
  if (!object(value)) fail("INVALID_SHAPE", path);
  if (Object.keys(value).some(key => !AUDIT_KEY.test(key) || BAD_KEYS.has(key))) fail("INVALID_SHAPE",path);
  if (own(value, "kind")) {
    if (value.kind === "non-finite") {
      closed(value, ["kind","value"], path);
      enumeration(value.value, ["positive-infinity","negative-infinity","nan"], pointer(path,"value"));
    } else if (value.kind === "css-numeric") {
      closed(value, ["kind","value","unit"], path);
      finite(value.value, pointer(path,"value"));
      requiredString(value.unit, pointer(path,"unit"));
    } else if (["unavailable","redacted"].includes(value.kind)) {
      closed(value, ["kind","reason"], path);
      requiredString(value.reason, pointer(path,"reason"), CODE);
    } else fail("INVALID_SHAPE", pointer(path,"kind"));
  } else {
    for (const key of Object.keys(value)) auditValue(value[key], pointer(path,key));
  }
}
export function encodeAuditValue(value) {
  const result = safeCopy(value, true);
  auditValue(result, "");
  return safeCopy(result);
}

const SENSITIVE_KEYS = ["token","secret","password","passwd","authorization","credential","session","signature","apikey","accesskey","xamz","xgoog"];
// Match complete scheme tokens, not the "data:" suffix inside "metadata:".
const URL_SCHEME = /(?<![A-Za-z0-9+.-])(?:https?\s*:|data\s*:|blob\s*:)/i;
const URL_SCHEMES = new RegExp(URL_SCHEME.source,"gi");
function schemeCount(value) { return value.match(URL_SCHEMES)?.length ?? 0; }
function unsafeURL(value, reason = "URL_UNSAFE") { return {value:{kind:"redacted",reason}, codes:[reason]}; }
function resourceString(value) {
  if (!/[%\\&:(]/.test(value)) return {value,codes:[]};
  // Escape sequences and multiple URL schemes have an ambiguous scalar grammar.
  if (/\\/.test(value)) return unsafeURL(value);
  const originalSchemes = schemeCount(value);
  if (originalSchemes > 1) return unsafeURL(value);
  let decoded = value;
  try {
    for (let pass = 0; pass < 3; pass++) {
      // Inspect nested percent layers without rewriting the retained source URL.
      const layered = decoded.replace(/%(?:25)+(?=[0-9a-f]{2})/gi,"%");
      const next = layered.replace(/(?:%[0-9a-f]{2})+/gi,sequence => decodeURIComponent(sequence));
      if (next === decoded) break;
      if (schemeCount(next) > originalSchemes) return unsafeURL(value);
      decoded = next;
    }
  } catch {
    if (URL_SCHEME.test(value) || /url\s*\(/i.test(value)) return unsafeURL(value);
  }
  if (/&#(?:x[0-9a-f]+|[0-9]+);?/i.test(value) && /(?:url|https?|data|blob)/i.test(value)) return unsafeURL(value);
  const looksLikeURL = URL_SCHEME.test(value) || /url\s*\(/i.test(value);
  if (!looksLikeURL) return {value,codes:[]};
  if (/\\|[\u0000-\u001f]/.test(value) || /(?<![A-Za-z0-9+.-])(?:data|blob)\s*:/i.test(value)) return unsafeURL(value);
  let raw = value, wrapper = false, quote = "";
  const css = /^url\(\s*(?:(["'])(.*?)\1|([^"'()\s]+))\s*\)$/i.exec(value);
  if (css) { wrapper = true; quote = css[1] || ""; raw = css[2] ?? css[3]; }
  if (!/^https?:\/\/[^\s"'()<>]+$/i.test(raw)) return unsafeURL(value);
  let parsed;
  try { parsed = new URL(raw); } catch { return unsafeURL(value); }
  if (!["http:","https:"].includes(parsed.protocol)) return unsafeURL(value);
  if (parsed.username || parsed.password) return unsafeURL(value,"URL_REDACTED");
  for (const key of parsed.searchParams.keys()) {
    const normalized = key.toLowerCase().replace(/[-_]/g,"");
    if (SENSITIVE_KEYS.some(part => normalized.includes(part))) return unsafeURL(value,"URL_REDACTED");
  }
  parsed.hash = "";
  const sanitized = parsed.href;
  return {value:wrapper ? "url(" + quote + sanitized + quote + ")" : sanitized,codes:[]};
}
function pageString(value) {
  if (value === null) return {value:null,codes:[]};
  if (typeof value !== "string" || /\\|[\u0000-\u0020]/.test(value)) return {value:null,codes:["URL_UNSAFE"]};
  try {
    const parsed = new URL(value);
    if (!["http:","https:"].includes(parsed.protocol)) return {value:null,codes:["URL_UNSAFE"]};
    parsed.username = ""; parsed.password = ""; parsed.search = ""; parsed.hash = "";
    return {value:parsed.href,codes:[]};
  } catch { return {value:null,codes:["URL_UNSAFE"]}; }
}
export function scrubAuditValue(value, context) {
  if (!["page-url","resource-url","style","keyframe"].includes(context)) fail("INVALID_SHAPE","/context");
  const codes = new Set();
  const normalized = redactUnsafeKeys(safeCopy(value,true),codes);
  auditValue(normalized,"");
  function scrub(entry, root = false) {
    if (root && context === "page-url") {
      const result = pageString(entry);
      result.codes.forEach(code => codes.add(code));
      return result.value;
    }
    if (typeof entry === "string") {
      const result = resourceString(entry);
      result.codes.forEach(code => codes.add(code));
      return result.value;
    }
    if (Array.isArray(entry)) return entry.map(item => scrub(item));
    if (object(entry)) {
      const result = Object.create(null);
      for (const key of Object.keys(entry)) result[key] = scrub(entry[key]);
      return result;
    }
    return entry;
  }
  return {value:safeCopy(scrub(normalized,true)),limitationCodes:[...codes].sort()};
}

const SHAPES = {
  page:["schemaVersion","id","contentHash","createdAt","derivedFromId","documentSessionId","url","environment","scope","collection","coverage","regions","evidence","findings","recommendations","observationRefs","captureRefs","detectorVersion","ruleVersion"],
  environment:["browserFamily","browserMajor","osFamily","rendererSessionId","zoomFactor","colorScheme","reducedMotion","locale"],
  scope:["mode","regionNodeKey"],
  collection:["generation","trigger","startedAt","endedAt","elapsedMs","activeWorkMs","maxBatchMs"],
  coverage:["mainFrameOnly","status","visitedElements","styledElements","skippedCandidates","boundaries","limitedReasons","observedViewport"],
  viewport:["width","height","dpr","scrollX","scrollY"],
  boundary:["nodeKey","kind","tag","reason"],
  region:["id","nodeKey","role","rect","nodeKeys","limitations"],
  rect:["x","y","width","height"],
  evidence:["id","nodeKey","tMs","api","property","value","unit","dataPointer","limitations"],
  finding:["id","regionId","nodeKeys","kind","claim","tier","evidenceRefs","counterEvidenceRefs","limitations","methodVersion"],
  evidenceRef:["source","sourceId","evidenceId"],
  recommendation:["id","ruleId","ruleVersion","regionId","findingIds","technique","summary","parameters","assumptions","missingInputs","alternatives","validationSteps"],
  captureRef:["captureId","contentHash"]
};
const NESTED = {
  page:{environment:"environment",scope:"scope",collection:"collection",coverage:"coverage",regions:["region"],evidence:["evidence"],findings:["finding"],recommendations:["recommendation"],captureRefs:["captureRef"]},
  coverage:{observedViewport:"viewport",boundaries:["boundary"]},
  region:{rect:"rect"},
  finding:{evidenceRefs:["evidenceRef"],counterEvidenceRefs:["evidenceRef"]}
};
export function projectPageAnalysis(draft) {
  const input = safeCopy(draft,true), droppedPaths = [];
  function project(value, shape, path) {
    if (!object(value)) fail("INVALID_SHAPE",path);
    const result = Object.create(null);
    for (const key of Object.keys(value)) {
      if (!SHAPES[shape].includes(key)) { droppedPaths.push(pointer(path,key)); continue; }
      if (shape === "page" && key === "contentHash") continue;
      const nested = NESTED[shape]?.[key];
      if (Array.isArray(nested)) {
        array(value[key],pointer(path,key));
        result[key] = value[key].map((entry,index) => project(entry,nested[0],pointer(pointer(path,key),index)));
      } else if (nested) result[key] = project(value[key],nested,pointer(path,key));
      else result[key] = value[key];
    }
    return result;
  }
  let record = project(input,"page","");
  const pageURL = scrubAuditValue(record.url,"page-url");
  record.url = pageURL.value;
  const privacyCodes = new Set(pageURL.limitationCodes);
  for (const [key,valueKey] of [["evidence","value"],["recommendations","parameters"]]) {
    if (!Array.isArray(record[key])) continue;
    for (let index = 0; index < record[key].length; index++) {
      const entry = record[key][index];
      if (!object(entry) || !own(entry,valueKey)) continue;
      const scrubbed = scrubAuditValue(entry[valueKey],"resource-url");
      entry[valueKey] = scrubbed.value;
      scrubbed.limitationCodes.forEach(code => privacyCodes.add(code));
      if (key === "evidence" && scrubbed.limitationCodes.length) {
        if (!Array.isArray(entry.limitations)) fail("INVALID_SHAPE","/evidence/" + index + "/limitations");
        entry.limitations = [...new Set([...entry.limitations,...scrubbed.limitationCodes])];
      }
    }
  }
  // Identifier strings are opaque references, never resource URLs or dereferenced here.
  function deep(entry,path = "") {
    if (identifierPath(path)) return entry;
    if (typeof entry === "string") {
      const result = resourceString(entry);
      result.codes.forEach(code => privacyCodes.add(code));
      return result.value;
    }
    if (Array.isArray(entry)) return entry.map((value,index) => deep(value,pointer(path,index)));
    if (object(entry)) {
      const result = Object.create(null);
      for (const key of Object.keys(entry)) result[key] = deep(entry[key],pointer(path,key));
      return result;
    }
    return entry;
  }
  record = deep(record);
  if (privacyCodes.size) {
    if (!object(record.coverage) || !Array.isArray(record.coverage.limitedReasons)) fail("INVALID_SHAPE","/coverage");
    record.coverage.limitedReasons = [...new Set([...record.coverage.limitedReasons,...privacyCodes])];
    record.coverage.status = "partial";
  }
  const validation = validateInternal(record,false);
  if (!validation.ok) fail(validation.errors[0].code,validation.errors[0].path);
  return {recordWithoutContentHash:record,droppedPaths:droppedPaths.map(diagnosticPath)};
}

function diagnosticPath(path) {
  if (!path) return "";
  const segments = path.slice(1).split("/").map(key => key.replace(/~1/g,"/").replace(/~0/g,"~"));
  let shape = "page", arrayShape = null;
  const safe = [];
  for (const key of segments) {
    if (/^(0|[1-9][0-9]*)$/.test(key)) {
      safe.push(key);
      shape = arrayShape || null;
      arrayShape = null;
      continue;
    }
    const known = shape && SHAPES[shape]?.includes(key);
    safe.push(known ? key : "$key");
    const nested = known ? NESTED[shape]?.[key] : null;
    arrayShape = Array.isArray(nested) ? nested[0] : null;
    shape = typeof nested === "string" ? nested : null;
  }
  return safe.map(key => "/" + key.replace(/~/g,"~0").replace(/\//g,"~1")).join("");
}
function redactUnsafeKeys(value,codes) {
  if (Array.isArray(value)) return value.map(entry => redactUnsafeKeys(entry,codes));
  if (!object(value)) return value;
  if (Object.keys(value).some(key => !AUDIT_KEY.test(key) || BAD_KEYS.has(key))) {
    codes.add("UNSAFE_KEY");
    return {kind:"redacted",reason:"UNSAFE_KEY"};
  }
  const result = Object.create(null);
  for (const key of Object.keys(value)) result[key] = redactUnsafeKeys(value[key],codes);
  return result;
}
function identifierPath(path) {
  return /^\/(?:id|derivedFromId|documentSessionId)$/.test(path) ||
    path === "/environment/rendererSessionId" || path === "/scope/regionNodeKey" ||
    /^\/captureRefs\/[0-9]+\/captureId$/.test(path) ||
    /^\/coverage\/boundaries\/[0-9]+\/nodeKey$/.test(path) ||
    /^\/(?:regions|evidence|findings|recommendations)\/[0-9]+\/(?:id|nodeKey|regionId)$/.test(path) ||
    /^\/(?:regions|findings)\/[0-9]+\/nodeKeys\/[0-9]+$/.test(path) ||
    /^\/recommendations\/[0-9]+\/findingIds\/[0-9]+$/.test(path) ||
    /^\/findings\/[0-9]+\/(?:evidenceRefs|counterEvidenceRefs)\/[0-9]+\/(?:sourceId|evidenceId)$/.test(path);
}
function emptyRefs() { return {captures:[],analyses:[]}; }
function refsFromValid(record) {
  return {
    captures:record.captureRefs.map(ref => ({captureId:ref.captureId,contentHash:ref.contentHash})),
    analyses:record.derivedFromId === null ? [] : [{id:record.derivedFromId}]
  };
}
function result(errors = [], externalRefs = emptyRefs(), hashVerified = null) {
  return {ok:errors.length === 0,errors,externalRefs,referenceStatus:"not-checked",hashVerified};
}
function validateShape(record, requireHash) {
  const p = (base,key) => pointer(base,key);
  closed(record, requireHash || own(record,"contentHash") ? SHAPES.page : SHAPES.page.filter(key => key !== "contentHash"),"");
  if (record.schemaVersion !== 1) fail("INVALID_SHAPE","/schemaVersion");
  requiredString(record.id,"/id",UUID);
  if (own(record,"contentHash")) requiredString(record.contentHash,"/contentHash",HASH);
  date(record.createdAt,"/createdAt");
  requiredString(record.documentSessionId,"/documentSessionId",UUID);
  if (record.derivedFromId !== null) {
    requiredString(record.derivedFromId,"/derivedFromId",UUID);
    if (record.derivedFromId.toLowerCase() === record.id.toLowerCase()) fail("INVALID_SHAPE","/derivedFromId");
  }
  if (record.url !== null) {
    requiredString(record.url,"/url");
    if (pageString(record.url).value !== record.url) fail("INVALID_URL","/url");
  }
  for (const name of ["detectorVersion","ruleVersion"]) requiredString(record[name],p("",name),null,96);
  const env = record.environment;
  closed(env,SHAPES.environment,"/environment");
  for (const [key,choices] of [
    ["browserFamily",["chrome","chromium","edge",null]],
    ["osFamily",["windows","macos","linux","chromeos",null]],
    ["colorScheme",["light","dark",null]],
    ["reducedMotion",["reduce","no-preference",null]]
  ]) enumeration(env[key],choices,p("/environment",key));
  if (env.browserMajor !== null) positive(env.browserMajor,"/environment/browserMajor",true);
  if (env.rendererSessionId !== null) requiredString(env.rendererSessionId,"/environment/rendererSessionId",UUID);
  if (env.zoomFactor !== null) positive(env.zoomFactor,"/environment/zoomFactor");
  if (env.locale !== null) requiredString(env.locale,"/environment/locale");
  closed(record.scope,SHAPES.scope,"/scope");
  enumeration(record.scope.mode,["page-inventory","selected-region"],"/scope/mode");
  if (record.scope.mode === "page-inventory") {
    if (record.scope.regionNodeKey !== null) fail("INVALID_SHAPE","/scope/regionNodeKey");
  } else requiredString(record.scope.regionNodeKey,"/scope/regionNodeKey",LOCAL);
  const collection = record.collection;
  closed(collection,SHAPES.collection,"/collection");
  positive(collection.generation,"/collection/generation",true);
  enumeration(collection.trigger,["initial","mutation","resize","history","pageshow","resume","manual"],"/collection/trigger");
  date(collection.startedAt,"/collection/startedAt"); date(collection.endedAt,"/collection/endedAt");
  for (const key of ["elapsedMs","activeWorkMs","maxBatchMs"]) finite(collection[key],p("/collection",key),0);
  if (collection.activeWorkMs > collection.elapsedMs) fail("INVALID_SHAPE","/collection/activeWorkMs");
  if (collection.maxBatchMs > collection.activeWorkMs) fail("INVALID_SHAPE","/collection/maxBatchMs");
  const coverage = record.coverage;
  closed(coverage,SHAPES.coverage,"/coverage");
  if (coverage.mainFrameOnly !== true) fail("INVALID_SHAPE","/coverage/mainFrameOnly");
  enumeration(coverage.status,["complete","partial"],"/coverage/status");
  for (const key of ["visitedElements","styledElements","skippedCandidates"]) finite(coverage[key],p("/coverage",key),0,true);
  if (coverage.visitedElements > 5000) fail("INVALID_SHAPE","/coverage/visitedElements");
  if (coverage.styledElements > 200 || coverage.styledElements > coverage.visitedElements) fail("INVALID_SHAPE","/coverage/styledElements");
  uniqueStrings(coverage.limitedReasons,"/coverage/limitedReasons",CODE);
  array(coverage.boundaries,"/coverage/boundaries");
  const boundaryKeys = new Set();
  coverage.boundaries.forEach((entry,index) => {
    const path = p("/coverage/boundaries",index);
    closed(entry,SHAPES.boundary,path);
    requiredString(entry.nodeKey,p(path,"nodeKey"),LOCAL);
    enumeration(entry.kind,["iframe","shadow-root"],p(path,"kind"));
    requiredString(entry.tag,p(path,"tag"),/^[a-z][a-z0-9-]{0,63}$/);
    requiredString(entry.reason,p(path,"reason"),CODE);
    const key = entry.nodeKey + ":" + entry.kind;
    if (boundaryKeys.has(key)) fail("INVALID_SHAPE",path);
    boundaryKeys.add(key);
  });
  if (coverage.status === "complete" && (coverage.boundaries.length || coverage.limitedReasons.length || coverage.skippedCandidates > 0)) fail("INVALID_SHAPE","/coverage/status");
  if (coverage.status === "partial" && !coverage.limitedReasons.length) fail("INVALID_SHAPE","/coverage/limitedReasons");
  const viewport = coverage.observedViewport;
  closed(viewport,SHAPES.viewport,"/coverage/observedViewport");
  for (const key of ["width","height","dpr"]) positive(viewport[key],p("/coverage/observedViewport",key));
  for (const key of ["scrollX","scrollY"]) finite(viewport[key],p("/coverage/observedViewport",key));

  const ids = {};
  for (const key of ["regions","evidence","findings","recommendations"]) {
    array(record[key],p("",key));
    ids[key] = new Set();
    record[key].forEach((entry,index) => {
      const path = p(p("",key),index);
      if (!object(entry)) fail("INVALID_SHAPE",path);
      requiredString(entry.id,p(path,"id"),LOCAL);
      if (ids[key].has(entry.id)) fail("INVALID_SHAPE",p(path,"id"));
      ids[key].add(entry.id);
    });
  }
  const resolve = (set,id,path) => { if (!set.has(id)) fail("UNRESOLVED_LOCAL_REF",path); };
  record.regions.forEach((entry,index) => {
    const path = p("/regions",index);
    closed(entry,SHAPES.region,path);
    requiredString(entry.nodeKey,p(path,"nodeKey"),LOCAL);
    requiredString(entry.role,p(path,"role"));
    uniqueStrings(entry.nodeKeys,p(path,"nodeKeys"),LOCAL);
    if (!entry.nodeKeys.includes(entry.nodeKey)) fail("INVALID_SHAPE",p(path,"nodeKeys"));
    uniqueStrings(entry.limitations,p(path,"limitations"),CODE);
    closed(entry.rect,SHAPES.rect,p(path,"rect"));
    for (const key of ["x","y"]) finite(entry.rect[key],p(p(path,"rect"),key));
    for (const key of ["width","height"]) finite(entry.rect[key],p(p(path,"rect"),key),0);
  });
  record.evidence.forEach((entry,index) => {
    const path = p("/evidence",index);
    closed(entry,SHAPES.evidence,path);
    if (entry.nodeKey !== null) requiredString(entry.nodeKey,p(path,"nodeKey"),LOCAL);
    if (entry.tMs !== null) {
      finite(entry.tMs,p(path,"tMs"),0);
      if (entry.tMs > collection.elapsedMs) fail("INVALID_SHAPE",p(path,"tMs"));
    }
    for (const key of ["api","property"]) requiredString(entry[key],p(path,key));
    if (entry.unit !== null) requiredString(entry.unit,p(path,"unit"));
    if (entry.dataPointer !== null) fail("UNSUPPORTED_AUDIT_FEATURE",p(path,"dataPointer"));
    auditValue(entry.value,p(path,"value"));
    uniqueStrings(entry.limitations,p(path,"limitations"),CODE);
  });
  function evidenceRefs(entries,path) {
    array(entries,path);
    const seen = new Set();
    entries.forEach((entry,index) => {
      const at = p(path,index);
      if (object(entry) && entry.source === "observation") fail("UNSUPPORTED_AUDIT_FEATURE",p(at,"source"));
      closed(entry,SHAPES.evidenceRef,at);
      if (entry.source !== "self" || entry.sourceId !== null) fail("INVALID_SHAPE",at);
      requiredString(entry.evidenceId,p(at,"evidenceId"),LOCAL);
      resolve(ids.evidence,entry.evidenceId,p(at,"evidenceId"));
      if (seen.has(entry.evidenceId)) fail("INVALID_SHAPE",at);
      seen.add(entry.evidenceId);
    });
  }
  record.findings.forEach((entry,index) => {
    const path = p("/findings",index);
    closed(entry,SHAPES.finding,path);
    if (entry.regionId !== null) {
      requiredString(entry.regionId,p(path,"regionId"),LOCAL);
      resolve(ids.regions,entry.regionId,p(path,"regionId"));
    }
    uniqueStrings(entry.nodeKeys,p(path,"nodeKeys"),LOCAL);
    for (const key of ["kind","claim"]) requiredString(entry[key],p(path,key));
    requiredString(entry.methodVersion,p(path,"methodVersion"),null,96);
    if (entry.tier === "observed") fail("UNSUPPORTED_AUDIT_FEATURE",p(path,"tier"));
    enumeration(entry.tier,["measured","inferred","unknown"],p(path,"tier"));
    evidenceRefs(entry.evidenceRefs,p(path,"evidenceRefs"));
    evidenceRefs(entry.counterEvidenceRefs,p(path,"counterEvidenceRefs"));
    uniqueStrings(entry.limitations,p(path,"limitations"),CODE);
    if (entry.tier === "measured" && !entry.evidenceRefs.length) fail("INVALID_SHAPE",p(path,"evidenceRefs"));
    if (entry.tier !== "measured" && !entry.limitations.length) fail("INVALID_SHAPE",p(path,"limitations"));
  });
  record.recommendations.forEach((entry,index) => {
    const path = p("/recommendations",index);
    closed(entry,SHAPES.recommendation,path);
    for (const key of ["ruleId","ruleVersion"]) requiredString(entry[key],p(path,key),null,96);
    for (const key of ["technique","summary"]) requiredString(entry[key],p(path,key));
    if (entry.regionId !== null) {
      requiredString(entry.regionId,p(path,"regionId"),LOCAL);
      resolve(ids.regions,entry.regionId,p(path,"regionId"));
    }
    uniqueStrings(entry.findingIds,p(path,"findingIds"),LOCAL);
    if (!entry.findingIds.length) fail("INVALID_SHAPE",p(path,"findingIds"));
    entry.findingIds.forEach((id,index) => resolve(ids.findings,id,p(p(path,"findingIds"),index)));
    if (!object(entry.parameters)) fail("INVALID_SHAPE",p(path,"parameters"));
    auditValue(entry.parameters,p(path,"parameters"));
    for (const key of ["assumptions","missingInputs","alternatives","validationSteps"]) {
      array(entry[key],p(path,key));
      entry[key].forEach((text,index) => requiredString(text,p(p(path,key),index)));
    }
    if (!entry.validationSteps.length) fail("INVALID_SHAPE",p(path,"validationSteps"));
  });
  array(record.observationRefs,"/observationRefs");
  if (record.observationRefs.length) fail("UNSUPPORTED_AUDIT_FEATURE","/observationRefs");
  array(record.captureRefs,"/captureRefs");
  const captureIDs = new Set();
  record.captureRefs.forEach((entry,index) => {
    const path = p("/captureRefs",index);
    closed(entry,SHAPES.captureRef,path);
    requiredString(entry.captureId,p(path,"captureId"));
    if (textBytes(entry.captureId) > 1024 || /[\u0000-\u001f\u007f]/.test(entry.captureId)) fail("INVALID_SHAPE",p(path,"captureId"));
    requiredString(entry.contentHash,p(path,"contentHash"),HASH);
    if (captureIDs.has(entry.captureId)) fail("INVALID_SHAPE",p(path,"captureId"));
    captureIDs.add(entry.captureId);
  });
  function checkPrivacy(value,path) {
    if (identifierPath(path)) return;
    if (typeof value === "string") {
      const scrubbed = path === "/url" ? pageString(value).value : resourceString(value).value;
      if (scrubbed !== value) fail("INVALID_URL",path);
    } else if (Array.isArray(value)) value.forEach((entry,index) => checkPrivacy(entry,p(path,index)));
    else if (object(value)) for (const key of Object.keys(value)) checkPrivacy(value[key],p(path,key));
  }
  checkPrivacy(record,"");
}
function validateInternal(input,requireHash) {
  try {
    const record = safeCopy(input);
    validateShape(record,requireHash);
    return result([],refsFromValid(record));
  } catch (error) {
    return result([{code:error instanceof AuditDataError ? error.code : "UNSAFE_INPUT",path:error instanceof AuditDataError ? error.path : ""}]);
  }
}
export function validatePageAnalysis(record) { return validateInternal(record,true); }
export function collectPageAnalysisRefs(record) {
  const validation = validateInternal(record,true);
  if (!validation.ok) fail(validation.errors[0].code,validation.errors[0].path);
  return validation.externalRefs;
}
function canonical(value) {
  if (Array.isArray(value)) return "[" + value.map(canonical).join(",") + "]";
  if (object(value)) return "{" + Object.keys(value).sort().map(key => JSON.stringify(key) + ":" + canonical(value[key])).join(",") + "}";
  return JSON.stringify(value);
}
export function canonicalJSON(value) { return canonical(safeCopy(value)); }
export function canonicalObservationJSON(value) {
  return canonical(safeCopy(value, false, 8 * MAX_BYTES, 1000000));
}
async function hashValidatedRecord(record) {
  const payload = Object.create(null);
  for (const key of Object.keys(record)) if (key !== "contentHash") payload[key] = record[key];
  const bytes = encoder.encode(canonical(payload));
  try {
    const hash = await globalThis.crypto.subtle.digest("SHA-256",bytes);
    return Array.from(new Uint8Array(hash),byte => byte.toString(16).padStart(2,"0")).join("");
  } catch { fail("UNSAFE_INPUT",""); }
}

export async function hashPageAnalysis(input) {
  const record = safeCopy(input);
  validateShape(record,false);
  return hashValidatedRecord(record);
}

export async function verifyPageAnalysis(input) {
  try {
    // The same private snapshot is validated and hashed, even if the caller mutates its copy.
    const record = safeCopy(input);
    validateShape(record,true);
    const externalRefs = refsFromValid(record);
    const actual = await hashValidatedRecord(record);
    if (actual !== record.contentHash) return result([{code:"HASH_MISMATCH",path:"/contentHash"}],externalRefs,false);
    return result([],externalRefs,true);
  } catch (error) {
    return result([{code:error instanceof AuditDataError ? error.code : "UNSAFE_INPUT",path:error instanceof AuditDataError ? error.path : ""}]);
  }
}
