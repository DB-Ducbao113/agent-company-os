// Legacy CaptureView v1: read-only public metadata and verified byte bindings.
const MiB = 1024*1024, JSON_LIMIT = 40*MiB;
const encoder = new TextEncoder();
const own = (value,key) => Object.prototype.hasOwnProperty.call(value,key);
const plain = value => value !== null && typeof value === 'object' && (Object.getPrototypeOf(value) === Object.prototype || Object.getPrototypeOf(value) === null);
const CONTROL = /[\u0000-\u001f\u007f]/;
const PUBLIC_KEYS = ['kind','viewVersion','legacy','readOnly','id','sourceSchemaVersion','record','environment','readiness','zoomFactor','comparable','limitations'];
const REDACTED = reason => ({kind:'redacted',reason});
export class LegacyCaptureError extends Error {
  constructor(code,path='') { super(code); this.name='LegacyCaptureError'; this.code=code; this.path=path; }
}
const fail = (code,path='') => { throw new LegacyCaptureError(code,path); };
const invalid = path => fail('LEGACY_INVALID_RECORD',path);
const limit = path => fail('LEGACY_LIMIT_EXCEEDED',path);
const integrity = path => fail('LEGACY_INTEGRITY_ERROR',path);

function safeJSON(input,maxBytes=JSON_LIMIT) {
  let values=0, bytes=0;
  const active = new Set();
  const add = size => { bytes+=size; if (bytes>maxBytes) limit(''); };
  function visit(value,depth=0) {
    if (++values>1000000 || depth>64) limit('');
    if (value===null) { add(4); return null; }
    if (typeof value==='boolean') { add(value?4:5); return value; }
    if (typeof value==='number') { if (!Number.isFinite(value)) invalid(''); add(JSON.stringify(value).length); return value; }
    if (typeof value==='string') {
      if (value.length>maxBytes) limit('');
      add(encoder.encode(JSON.stringify(value)).byteLength);
      return value;
    }
    if (typeof value!=='object' || (!Array.isArray(value) && !plain(value)) || active.has(value)) invalid('');
    if (Object.getOwnPropertySymbols(value).length) invalid('');
    active.add(value);
    const descriptors=Object.getOwnPropertyDescriptors(value);
    let result;
    if (Array.isArray(value)) {
      if (Object.getPrototypeOf(value)!==Array.prototype || !Number.isSafeInteger(value.length)) invalid('');
      if (Object.keys(descriptors).length!==value.length+1) invalid('');
      result=[]; add(2+Math.max(0,value.length-1));
      for (let i=0;i<value.length;i++) {
        const entry=descriptors[String(i)];
        if (!entry || !own(entry,'value') || !entry.enumerable) invalid('');
        result.push(visit(entry.value,depth+1));
      }
    } else {
      result=Object.create(null);
      const keys=Object.keys(descriptors); add(2+Math.max(0,keys.length-1));
      for (const key in value) if (!own(value,key)) invalid('');
      for (const key of keys) {
        const entry=descriptors[key];
        if (['__proto__','prototype','constructor'].includes(key) || !own(entry,'value') || !entry.enumerable) invalid('');
        add(encoder.encode(JSON.stringify(key)).byteLength+1);
        result[key]=visit(entry.value,depth+1);
      }
    }
    active.delete(value);
    return result;
  }
  return visit(input);
}
function canonical(value) {
  if (Array.isArray(value)) return '['+value.map(canonical).join(',')+']';
  if (plain(value)) return '{'+Object.keys(value).sort().map(key=>JSON.stringify(key)+':'+canonical(value[key])).join(',')+'}';
  return JSON.stringify(value);
}
function freeze(value) {
  if (Array.isArray(value) || plain(value)) { for (const key of Object.keys(value)) freeze(value[key]); Object.freeze(value); }
  return value;
}
async function digest(bytes) {
  const result=await crypto.subtle.digest('SHA-256',bytes);
  return Array.from(new Uint8Array(result),x=>x.toString(16).padStart(2,'0')).join('');
}
function identifier(value,path) {
  if (typeof value!=='string' || !value.length || encoder.encode(value).byteLength>1024 || CONTROL.test(value)) invalid(path);
  return value;
}
function decodeDataURL(url,maxBytes,path) {
  if (typeof url!=='string' || !/^data:/i.test(url)) integrity(path);
  const comma=url.indexOf(',');
  if (comma<0) integrity(path);
  const header=url.slice(5,comma), payload=url.slice(comma+1);
  if (/[^\x20-\x7e]/.test(header)) integrity(path);
  const parts=header.split(';');
  const declaredMime=parts[0] ? parts[0].toLowerCase() : null;
  if (declaredMime && !/^[a-z0-9!#$&^_.+-]+\/[a-z0-9!#$&^_.+-]+$/.test(declaredMime)) integrity(path);
  let base64=false;
  for (let i=1;i<parts.length;i++) {
    if (/^base64$/i.test(parts[i])) { if(i!==parts.length-1) integrity(path); base64=true; }
    else if (!/^[A-Za-z0-9!#$&^_.+-]+=[\x21-\x3a\x3c-\x7e]*$/.test(parts[i])) integrity(path);
  }
  const percentByte = index => {
    const pair=payload.slice(index+1,index+3);
    if (!/^[0-9a-f]{2}$/i.test(pair)) integrity(path);
    return parseInt(pair,16);
  };
  let bytes;
  if (base64) {
    const chunks=[]; let chunk='';
    for (let i=0;i<payload.length;i++) {
      let code=payload.charCodeAt(i);
      if (code===37) { code=percentByte(i); i+=2; }
      if (code>127) integrity(path);
      chunk+=String.fromCharCode(code);
      if (chunk.length>=16384) { chunks.push(chunk); chunk=''; }
    }
    chunks.push(chunk);
    let encoded=chunks.join('').replace(/[\t\n\f\r ]/g,'');
    if (!/^[A-Za-z0-9+/]*={0,2}$/.test(encoded) || encoded.length%4===1) integrity(path);
    if (encoded.includes('=')) {
      if (encoded.length%4!==0) integrity(path);
      const padding=encoded.endsWith('==')?2:1;
      if ((encoded.length-padding)%4!==4-padding) integrity(path);
    } else encoded+='='.repeat((4-encoded.length%4)%4);
    const size=encoded.length/4*3-(encoded.endsWith('==')?2:encoded.endsWith('=')?1:0);
    if (size>maxBytes) limit(path);
    let binary;
    try { binary=atob(encoded); } catch { integrity(path); }
    bytes=Uint8Array.from(binary,c=>c.charCodeAt(0));
  } else {
    const scan = output => {
      let count=0;
      const emit = byte => { if (++count>maxBytes) limit(path); if(output) output[count-1]=byte; };
      for (let i=0;i<payload.length;i++) {
        let code=payload.charCodeAt(i);
        if (code===37) { emit(percentByte(i)); i+=2; continue; }
        if (code>=0xd800 && code<=0xdbff) {
          const low=payload.charCodeAt(i+1);
          if (!(low>=0xdc00 && low<=0xdfff)) integrity(path);
          code=0x10000+((code-0xd800)<<10)+(low-0xdc00); i++;
        } else if(code>=0xdc00 && code<=0xdfff) integrity(path);
        if(code<0x80) emit(code);
        else if(code<0x800) { emit(0xc0|(code>>6)); emit(0x80|(code&63)); }
        else if(code<0x10000) { emit(0xe0|(code>>12)); emit(0x80|((code>>6)&63)); emit(0x80|(code&63)); }
        else { emit(0xf0|(code>>18)); emit(0x80|((code>>12)&63)); emit(0x80|((code>>6)&63)); emit(0x80|(code&63)); }
      }
      return count;
    };
    bytes=new Uint8Array(scan(null)); scan(bytes);
  }
  return {bytes,declaredMime};
}
async function verifyPNG(bytes,path) {
  const signature=[137,80,78,71,13,10,26,10];
  if (bytes.length<33 || signature.some((v,i)=>bytes[i]!==v)) integrity(path);
  const view=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
  if (view.getUint32(8)!==13 || String.fromCharCode(...bytes.slice(12,16))!=='IHDR') integrity(path);
  const width=view.getUint32(16), height=view.getUint32(20);
  if(!width || !height) integrity(path);
  if(width>8192 || height>8192 || width*height>16000000) limit(path);
  let bitmap;
  try {
    bitmap=await createImageBitmap(new Blob([bytes],{type:'image/png'}));
    if(bitmap.width!==width || bitmap.height!==height) integrity(path);
    return {width,height};
  } catch(error) {
    if(error instanceof LegacyCaptureError) throw error;
    integrity(path);
  } finally { bitmap?.close(); }
}
export function publicLegacyCaptureView(view) {
  if (!plain(view)) invalid('');
  const projected=Object.create(null);
  for (const key of PUBLIC_KEYS) {
    const entry=Object.getOwnPropertyDescriptor(view,key);
    if (!entry || !own(entry,'value')) invalid('');
    projected[key]=entry.value;
  }
  return safeJSON(projected);
}

export function canonicalCaptureJSON(value) {
  return canonical(safeJSON(value));
}

export async function normalizeLegacyCapture(raw,{bindAssetUrls=false,verifyAsset=null}={}) {
  // The v2 builder consumes transient base64 and stores the bytes separately.
  // Keep the legacy and public metadata limits independent of that input.
  const source=safeJSON(raw,verifyAsset?128*MiB:JSON_LIMIT);
  if(!plain(source)) invalid('');
  if(source.schemaVersion!==1) fail('LEGACY_UNSUPPORTED_SCHEMA','/schemaVersion');
  identifier(source.id,'/id');
  const limitations=new Set(['LEGACY_ENVIRONMENT_UNKNOWN','LEGACY_READINESS_UNKNOWN','LEGACY_REFERENCE_ONLY']);
  const resourceMap=new Map(), bindings=new Map(), validMarkers=new Set();
  const mark=code=>limitations.add(code);
  const missing=()=>mark('LEGACY_METADATA_INCOMPLETE');
  const get=(object,key)=>{ if(!own(object,key)) { missing(); return null; } return object[key]; };
  function object(value,path) { if(!plain(value)) invalid(path); return value; }
  function text(value,path) { if(value!==null && typeof value!=='string') invalid(path); return value; }
  function number(value,path,nonnegative=false) { if(value!==null && (typeof value!=='number' || !Number.isFinite(value) || (nonnegative && value<0))) invalid(path); return value; }
  function boolean(value,path) { if(value!==null && typeof value!=='boolean') invalid(path); return value; }
  function fields(value,keys,path,convert) {
    if(value===null) return null;
    object(value,path);
    const result=Object.create(null);
    for(const key of keys) result[key]=convert(get(value,key),path+'/'+key,key);
    return result;
  }
  function list(value,path,convert) {
    if(value===null) return null;
    if(!Array.isArray(value)) invalid(path);
    return value.map((item,index)=>convert(item,path+'/'+index,index));
  }
  function redacted(reason='LEGACY_URL_REDACTED') { mark(reason); return REDACTED(reason); }
  function hiddenRemoteScheme(value) {
    const schemes=/(?<![A-Za-z0-9+.-])(?:(?:[a-z][a-z0-9+.-]{0,31}):\/\/|(?:data|blob|javascript|file|filesystem|about|mailto|tel)\s*:)/gi;
    const count=text=>(text.match(schemes)||[]).length;
    if(count(value)!==1) return true;
    let decoded=value;
    for(let pass=0;pass<4;pass++) {
      const next=decoded
        .replace(/%([0-9a-f]{2})/gi,(_,hex)=>String.fromCharCode(parseInt(hex,16)))
        .replace(/&#(?:x([0-9a-f]+)|([0-9]+));?/gi,(_,hex,decimal)=>{
          const point=parseInt(hex||decimal,hex?16:10);
          return point>0x10ffff?'\ufffd':String.fromCodePoint(point);
        })
        .replace(/\\(?:([0-9a-f]{1,6})\s?|([^\r\n]))/gi,(_,hex,char)=>{
          const point=hex?parseInt(hex,16):0;
          return hex?(point>0x10ffff?'\ufffd':String.fromCodePoint(point)):char;
        });
      if(count(next)!==1) return true;
      if(next===decoded) return false;
      decoded=next;
    }
    return /%[0-9a-f]{2}|&#|\\/i.test(decoded);
  }
  function httpURL(value) {
    if(typeof value!=='string') return null;
    try {
      const parsed=new URL(value);
      if(!['http:','https:'].includes(parsed.protocol)) return null;
      if(hiddenRemoteScheme(value)) { mark('LEGACY_URL_REDACTED'); return null; }
      const changed=Boolean(parsed.username||parsed.password||parsed.search||parsed.hash);
      parsed.username='';parsed.password='';parsed.search='';parsed.hash='';
      if(changed) mark('LEGACY_URL_REDACTED');
      return parsed.href;
    } catch { return null; }
  }
  function resourceURL(value) {
    if(bindings.has(value)) return 'rl-asset:'+bindings.get(value);
    if(/^#[A-Za-z_][A-Za-z0-9_.:-]{0,127}$/.test(value)) return value;
    if(/^rl-asset:/.test(value) && validMarkers.has(value)) return value;
    const remote=httpURL(value);
    if(remote) return remote;
    mark('LEGACY_UNBOUND_RESOURCE_REDACTED');
    return 'rl-redacted:resource';
  }
  function scrub(value,path) {
    if(value===null) return null;
    text(value,path);
    // Parse resource tokens before inspecting payload text: bound data bytes are
    // private evidence and must become a marker, never an executable URL.
    let output='', cursor=0;
    const pattern=/url\s*\(/ig;
    let match;
    while((match=pattern.exec(value))) {
      output+=value.slice(cursor,match.index);
      let index=pattern.lastIndex;
      while(/\s/.test(value[index]||'') && index<value.length) index++;
      const quote=value[index]==='"'||value[index]==="'"?value[index++]:null;
      const start=index;
      if(quote) {
        while(index<value.length && value[index]!==quote) { if(value[index]==='\\') return redacted(); index++; }
        if(index>=value.length) return redacted();
      } else while(index<value.length && value[index]!==')') index++;
      let url=value.slice(start,index).trim();
      if(quote) { index++; while(/\s/.test(value[index]||'') && index<value.length) index++; }
      if(value[index]!==')' || !quote && /\s|[("'\\]/.test(url)) return redacted();
      url=resourceURL(url);
      output+='url('+JSON.stringify(url)+')';
      cursor=index+1;pattern.lastIndex=cursor;
    }
    output+=value.slice(cursor);
    const markers=output.match(/rl-asset:[A-Za-z0-9_-]+/g)||[];
    if(markers.some(marker=>!validMarkers.has(marker))) return redacted();

    function unsafeRemainder(chunk) {
      let decoded=chunk;
      for(let pass=0;pass<4;pass++) {
        const next=decoded
          .replace(/%([0-9a-f]{2})/gi,(_,hex)=>String.fromCharCode(parseInt(hex,16)))
          .replace(/&#(?:x([0-9a-f]+)|([0-9]+));?/gi,(_,hex,decimal)=>{
            const point=parseInt(hex||decimal,hex?16:10);
            return point>0x10ffff?'':String.fromCodePoint(point);
          })
          .replace(/\\(?:([0-9a-f]{1,6})\s?|([^\r\n]))/gi,(_,hex,char)=>{
            const point=hex?parseInt(hex,16):0;
            return hex?(point>0x10ffff?'':String.fromCodePoint(point)):char;
          });
        if(/(?:https?|data|blob|javascript)\s*:|expression\s*\(/i.test(next)) return true;
        if(next===decoded) return false;
        decoded=next;
      }
      // Do not retain an encoding chain beyond the supported inspection depth.
      return /%[0-9a-f]{2}|&#|\\/i.test(decoded);
    }
    // Inspect only text outside independently parsed HTTP URLs. A visible safe
    // URL cannot hide a second percent/CSS/entity-encoded URI in the same value.
    let result='', at=0, unsafe=false;
    const remote=/https?:\/\/[^\s"'<>\\)]+/gi;
    while((match=remote.exec(output))) {
      const before=output.slice(at,match.index), safe=httpURL(match[0]);
      if(unsafeRemainder(before) || !safe) { unsafe=true; break; }
      result+=before+safe;at=remote.lastIndex;
    }
    const tail=output.slice(at);
    if(unsafe || unsafeRemainder(tail)) {
      return redacted(/(?:data|blob)\s*:/i.test(output)?'LEGACY_UNBOUND_RESOURCE_REDACTED':'LEGACY_URL_REDACTED');
    }
    return result+tail;
  }
  async function register(bytes,verifiedMime=null) {
    const id=await digest(bytes);
    let resource=resourceMap.get(id);
    if(!resource) { resource={id,mime:verifiedMime,bytes:bytes.byteLength,blob:new Blob([bytes],{type:verifiedMime||''})}; resourceMap.set(id,resource); }
    else if(verifiedMime && !resource.mime) { resource.mime=verifiedMime; resource.blob=new Blob([bytes],{type:verifiedMime}); }
    return id;
  }
  let assetBytes=0;
  const assetDigests=new Set();
  const assets=await (async()=>{
    const rawAssets=get(source,'assets');
    if(rawAssets===null) return null;
    if(!Array.isArray(rawAssets)) invalid('/assets');
    const result=[];
    for(let i=0;i<rawAssets.length;i++) {
      const rawAsset=object(rawAssets[i],'/assets/'+i), path='/assets/'+i, id='legacy-asset-'+i;
      const sourceURL=get(rawAsset,'url'), sourceStatus=get(rawAsset,'status');
      text(sourceURL,path+'/url');text(sourceStatus,path+'/status');
      if(bindAssetUrls&&sourceURL) {
        bindings.set(sourceURL,bindings.get(sourceURL)||id);
        validMarkers.add('rl-asset:'+id);
      }
      const data=own(rawAsset,'dataUrl')?rawAsset.dataUrl:null;
      if(data!==null && typeof data!=='string') integrity(path+'/dataUrl');
      const fromURL=typeof sourceURL==='string' && /^data:/i.test(sourceURL)?sourceURL:null;
      if(data && fromURL && data!==fromURL) integrity(path);
      const payload=data||fromURL;
      let resourceId=null,declaredMime=null,bytes=null,rejected=false;
      if(payload) {
        let decoded;
        try { decoded=decodeDataURL(payload,6*MiB,path); }
        catch(error) { if(!verifyAsset)throw error; }
        const verifiedMime=decoded&&verifyAsset?.(decoded,rawAsset.kind);
        rejected=Boolean(verifyAsset&&!verifiedMime);
        if(!rejected) {
          if(!decoded.bytes.byteLength) integrity(path);
          resourceId=await register(decoded.bytes,verifiedMime||null);
          if(!assetDigests.has(resourceId)) { assetDigests.add(resourceId);assetBytes+=decoded.bytes.byteLength;if(assetBytes>32*MiB) limit('/assets'); }
          declaredMime=verifiedMime||decoded.declaredMime;bytes=decoded.bytes.byteLength;
          bindings.set(payload,bindings.get(payload)||id);
          validMarkers.add('rl-asset:'+id);
        }
      } else if(sourceStatus==='embedded') integrity(path);
      const kind=get(rawAsset,'kind'), reason=rejected?'MIME_OR_CONTENT_REJECTED':get(rawAsset,'reason');
      text(kind,path+'/kind');text(reason,path+'/reason');
      const type=typeof sourceURL==='string'?(/^data:/i.test(sourceURL)?'data':/^blob:/i.test(sourceURL)?'blob':/^https?:/i.test(sourceURL)?'http':'unknown'):'unknown';
      result.push({id,kind,sourceType:type,url:httpURL(sourceURL),sourceStatus,status:resourceId?'embedded':rejected?'missing':['external','missing','blocked'].includes(sourceStatus)?sourceStatus:'unknown',resourceId,declaredMime,bytes,reason});
    }
    return result;
  })();
  function string(value,path) { return scrub(text(value,path),path); }
  function safeSourceURL(value,path) {
    if(value===null) return null;
    text(value,path);
    if(bindings.has(value)) return 'rl-asset:'+bindings.get(value);
    if(/^rl-asset:/.test(value) && validMarkers.has(value)) return value;
    const result=httpURL(value);
    if(!result) mark(/^(?:data|blob):/i.test(value)?'LEGACY_UNBOUND_RESOURCE_REDACTED':'LEGACY_URL_REDACTED');
    return result;
  }
  const rect=(value,path)=>fields(value,['x','y','width','height','top','left','right','bottom'],path,(v,p,k)=>number(v,p,['width','height'].includes(k)));
  const style=(value,path)=>{
    if(value===null) return null;object(value,path);
    const result=Object.create(null);
    for(const key of Object.keys(value)) if(/^-?[a-z][a-z0-9-]*$/.test(key)) result[key]=string(value[key],path);
    return result;
  };
  const record=Object.create(null);
  record.schemaVersion=1;record.id=source.id;
  record.createdAt=text(get(source,'createdAt'),'/createdAt');
  if(record.createdAt!==null) {
    const match=/^(\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2})(?:\.(\d{1,3}))?Z$/.exec(record.createdAt);
    const normalized=match?match[1]+'.'+(match[2]||'').padEnd(3,'0')+'Z':null;
    if(!normalized || !Number.isFinite(Date.parse(normalized)) || new Date(normalized).toISOString()!==normalized) invalid('/createdAt');
  }
  record.title=string(get(source,'title'),'/title');
  record.url=safeSourceURL(get(source,'url'),'/url');
  record.viewport=fields(get(source,'viewport'),['width','height','dpr','scrollX','scrollY','visualViewport'],'/viewport',(v,p,k)=>k==='visualViewport'?fields(v,['width','height','offsetLeft','offsetTop','scale'],p,(n,q,key)=>number(n,q,['width','height','scale'].includes(key))):number(v,p,['width','height','dpr'].includes(k)));
  record.selection=fields(get(source,'selection'),['mode','tag','rect','nodeCount'],'/selection',(v,p,k)=>k==='rect'?rect(v,p):k==='nodeCount'?number(v,p,true):string(v,p));
  record.replay=fields(get(source,'replay'),['width','height','mode','background'],'/replay',(v,p,k)=>['width','height'].includes(k)?number(v,p,true):string(v,p));
  record.nodes=list(get(source,'nodes'),'/nodes',(node,path)=>{
    object(node,path);
    const out=Object.create(null);
    for(const key of ['id','parentId','tag','rect','style','text','attributes','pseudo','scroll','image','canvasCaptured','shadowRootDetected']) {
      const value=get(node,key), p=path+'/'+key;
      if(key==='id') out[key]=identifier(value,p);
      else if(key==='parentId') out[key]=value===null?null:identifier(value,p);
      else if(key==='rect') out[key]=rect(value,p);
      else if(key==='style') out[key]=style(value,p);
      else if(key==='scroll') out[key]=fields(value,['left','top','width','height'],p,(v,q,k)=>number(v,q,['width','height'].includes(k)));
      else if(key==='image') out[key]=fields(value,['url','naturalWidth','naturalHeight'],p,(v,q,k)=>k==='url'?safeSourceURL(v,q):number(v,q,true));
      else if(key==='attributes') {
        if(value===null) out[key]=null;
        else { object(value,p);out[key]=Object.create(null);for(const k of ['alt','title','role','aria-label']) if(own(value,k)) out[key][k]=string(value[k],p); }
      } else if(key==='pseudo') {
        if(value===null) out[key]=null;
        else { object(value,p);out[key]=Object.create(null);for(const k of ['::before','::after','::marker']) if(own(value,k)) out[key][k]=style(value[k],p); }
      } else if(['canvasCaptured','shadowRootDetected'].includes(key)) out[key]=boolean(value,p);
      else out[key]=string(value,p);
    }
    if(['input','textarea','select'].includes(node.tag)) { if(node.text) mark('LEGACY_FORM_TEXT_OMITTED');out.text=null; }
    return out;
  });
  record.ancestors=list(get(source,'ancestors'),'/ancestors',(value,path)=>fields(value,['tag','rect','display','position','transform','opacity','overflow','backgroundColor','backgroundImage','gridTemplateColumns','gap'],path,(v,p,k)=>k==='rect'?rect(v,p):string(v,p)));
  record.assets=assets;
  const descriptors=new Set(['font-family','src','font-style','font-weight','font-stretch','font-display','font-feature-settings','font-variation-settings','font-named-instance','unicode-range','font-variant','ascent-override','descent-override','line-gap-override','size-adjust']);
  record.fontFaces=list(get(source,'fontFaces'),'/fontFaces',(face,path)=>{object(face,path);const result=Object.create(null);for(const key of Object.keys(face))if(descriptors.has(key))result[key]=string(face[key],path);return result;});
  record.stylesheets=list(get(source,'stylesheets'),'/stylesheets',safeSourceURL);
  record.css=string(get(source,'css'),'/css');
  record.tokens=fields(get(source,'tokens'),['colors','fonts','fontSizes'],'/tokens',(value,path,key)=>list(value,path,(item,p)=>fields(item,[key==='fonts'?'family':'value','count'],p,(v,q,k)=>k==='count'?number(v,q,true):string(v,q))));
  record.metrics=fields(get(source,'metrics'),['nodeCount','assetCount','fontFaceCount','embeddedBytes'],'/metrics',(v,p)=>number(v,p,true));
  record.warnings=list(get(source,'warnings'),'/warnings',string);
  record.embedded=boolean(get(source,'embedded'),'/embedded');
  record.screenshot=null;
  const shot=get(source,'screenshot');
  if(shot===null) mark('LEGACY_SCREENSHOT_MISSING');
  else {
    object(shot,'/screenshot');
    const result=fields(shot,['bitmapWidth','bitmapHeight','scaleX','scaleY','clipCss','partial'],'/screenshot',(v,p,k)=>k==='partial'?boolean(v,p):k==='clipCss'?fields(v,['x','y','width','height'],p,(n,q,key)=>number(n,q,['width','height'].includes(key))):number(v,p,true));
    Object.assign(result,{resourceId:null,cropBitmapWidth:null,cropBitmapHeight:null,mime:null});
    const data=own(shot,'cropDataUrl')?shot.cropDataUrl:null;
    if(data===null || data==='') mark('LEGACY_SCREENSHOT_MISSING');
    else {
      if(typeof data!=='string') integrity('/screenshot');
      const decoded=decodeDataURL(data,JSON_LIMIT,'/screenshot');
      if(decoded.declaredMime!=='image/png') integrity('/screenshot');
      const dimensions=await verifyPNG(decoded.bytes,'/screenshot');
      Object.assign(result,{resourceId:await register(decoded.bytes,'image/png'),cropBitmapWidth:dimensions.width,cropBitmapHeight:dimensions.height,mime:'image/png'});
    }
    record.screenshot=result;
  }
  for(const asset of record.assets||[]) { asset.kind=string(asset.kind,'/assets/kind');asset.sourceStatus=string(asset.sourceStatus,'/assets/sourceStatus');asset.reason=string(asset.reason,'/assets/reason'); }
  if(['html','rawHtml','rawHTML','replaySource','preview'].some(key=>own(source,key))) mark('LEGACY_PRIVATE_REPLAY_OMITTED');
  const view={kind:'legacy-capture',viewVersion:1,legacy:true,readOnly:true,id:source.id,sourceSchemaVersion:1,record,environment:null,readiness:null,zoomFactor:null,comparable:false,limitations:[...limitations].sort()};
  const payload=canonical(safeJSON(view));
  if(encoder.encode(payload).byteLength>JSON_LIMIT) limit('');
  const contentHash=await digest(encoder.encode(payload));
  const resources=[...resourceMap.values()].sort((a,b)=>a.id<b.id?-1:a.id>b.id?1:0);
  return freeze({...view,contentHash,resources});
}
