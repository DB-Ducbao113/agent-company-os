import {canonicalCaptureJSON} from './audit/legacy-capture.js';
import {PIXEL_ALGORITHM, sizeAllowed} from './pixel-difference.js';
import {screenshotViewport} from './screenshot-geometry.js';

export const COMPARISON_RECIPE=Object.freeze({
  algorithmVersion:PIXEL_ALGORITHM,threshold:16,alignment:'top-left',canvas:'union',alphaBackground:'#ffffff'
});
const invalidReasons=['capture-missing','schema-unsupported','hash-mismatch','screenshot-missing',
  'image-decode-failed','geometry-invalid'];
const referenceReasons=['partial-capture','metadata-unknown','viewport-mismatch','dpr-mismatch','zoom-mismatch',
  'scale-mismatch','runtime-mismatch','preferences-mismatch','readiness-not-stable','state-unconfirmed',
  'content-limited','image-budget','candidate-not-loopback'];
const hash=/^[a-f0-9]{64}$/;
const uuid=/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/;
const exact=(value,keys)=>value&&typeof value==='object'&&!Array.isArray(value)&&
  Object.keys(value).length===keys.length&&keys.every(key=>Object.hasOwn(value,key));
const finite=(value)=>typeof value==='number'&&Number.isFinite(value);
const positive=(value)=>finite(value)&&value>0;
const same=(left,right)=>Math.abs(left-right)<=1e-6;
const imageSize=(width,height)=>Number.isSafeInteger(width)&&Number.isSafeInteger(height)&&width>0&&height>0;
const currentRecipe=recipe=>exact(recipe,Object.keys(COMPARISON_RECIPE))&&
  Object.entries(COMPARISON_RECIPE).every(([key,value])=>recipe[key]===value);

export function isCaptureRef(ref) {
  return exact(ref,['captureId','contentHash'])&&typeof ref.captureId==='string'&&
    ref.captureId.length>0&&new TextEncoder().encode(ref.captureId).length<=1024&&
    !/[\u0000-\u001f\u007f]/.test(ref.captureId)&&typeof ref.contentHash==='string'&&hash.test(ref.contentHash);
}

export function isLoopbackCapture(url) {
  try {
    const value=new URL(url);
    return ['http:','https:'].includes(value.protocol)&&!value.username&&!value.password&&
      ['localhost','127.0.0.1','[::1]'].includes(value.hostname);
  } catch {return false;}
}

function cropHasGeometry(record) {
  const {screenshot:shot,viewport,selection}=record;
  const rect=selection?.rect;
  if(!viewport||!positive(viewport.width)||!positive(viewport.height)||!rect||
    ![rect.x,rect.y].every(finite)||!positive(rect.width)||!positive(rect.height))return false;
  if(!shot?.resourceId)return true;
  const clip=shot.clipCss;
  if(!clip||![clip.x,clip.y].every(finite)||!positive(clip.width)||!positive(clip.height)||
     !imageSize(shot.bitmapWidth,shot.bitmapHeight)||!imageSize(shot.cropBitmapWidth,shot.cropBitmapHeight)||
     !positive(shot.scaleX)||!positive(shot.scaleY)||typeof shot.partial!=='boolean')return false;
  const x=Math.max(0,rect.x),y=Math.max(0,rect.y);
  if(!same(clip.x,x)||!same(clip.y,y)||
     shot.cropBitmapWidth!==Math.min(shot.bitmapWidth,Math.ceil((clip.x+clip.width)*shot.scaleX))-Math.floor(clip.x*shot.scaleX)||
     shot.cropBitmapHeight!==Math.min(shot.bitmapHeight,Math.ceil((clip.y+clip.height)*shot.scaleY))-Math.floor(clip.y*shot.scaleY))
    return false;
  const edgeX=rect.x+rect.width,edgeY=rect.y+rect.height;
  const matches=({width,height})=>same(clip.width,Math.min(width,edgeX)-x)&&
    same(clip.height,Math.min(height,edgeY)-y)&&
    same(shot.scaleX,shot.bitmapWidth/width)&&same(shot.scaleY,shot.bitmapHeight/height)&&
    shot.partial===(rect.x<0||rect.y<0||edgeX>width||edgeY>height);
  // Older captures calculated clips from the integer layout viewport.
  return matches(viewport)||matches(screenshotViewport(viewport));
}

function scrollAndPosition(record) {
  const nodes=record.nodes||[];
  return {
    scroll:nodes.filter(node=>node.scroll?.left||node.scroll?.top).map(node=>[node.tag,node.scroll.left,node.scroll.top]),
    sticky:nodes.filter(node=>['fixed','sticky'].includes(node.styles?.position)).map(node=>
      [node.tag,node.styles.position,node.rect?.x-record.selection?.rect?.x,node.rect?.y-record.selection?.rect?.y])
  };
}

function contentLimited(record) {
  return (record.nodes||[]).some(node=>node.shadowRootDetected)||
    (record.warnings||[]).some(warning=>typeof warning==='string'&&/Đã loại phần tử <(?:iframe|object|embed)>/i.test(warning));
}

export function comparisonPreflight(reference,candidate,stateConfirmed) {
  const reasons=new Set([...(reference.reasons||[]),...(candidate.reasons||[])]);
  const left=reference.record,right=candidate.record;
  if(!stateConfirmed)reasons.add('state-unconfirmed');
  for(const record of [left,right].filter(Boolean)) {
    if(!record.screenshot?.resourceId)reasons.add('screenshot-missing');
    if(record.screenshot?.partial)reasons.add('partial-capture');
    if(contentLimited(record))reasons.add('content-limited');
    if(record.schemaVersion===1) {
      reasons.add('metadata-unknown');
    } else {
      if(!cropHasGeometry(record))reasons.add('geometry-invalid');
      if(record.readiness?.status!=='stable')reasons.add('readiness-not-stable');
    }
  }
  if(right?.url&&!isLoopbackCapture(right.url)||right&&right.schemaVersion===2&&!right.url)
    reasons.add('candidate-not-loopback');
  if(left&&right) {
    const compare=(a,b,reason,isKnown=(value)=>value!==undefined&&value!==null&&value!=='',equal=Object.is)=>{
      if(!isKnown(a)||!isKnown(b))reasons.add('metadata-unknown');
      else if(!equal(a,b))reasons.add(reason);
    };
    for(const key of ['width','height'])compare(left.viewport?.[key],right.viewport?.[key],'viewport-mismatch',positive,same);
    compare(left.viewport?.dpr,right.viewport?.dpr,'dpr-mismatch',positive,same);
    compare(left.environment?.zoomFactor,right.environment?.zoomFactor,'zoom-mismatch',positive,same);
    for(const key of ['scaleX','scaleY'])compare(left.screenshot?.[key],right.screenshot?.[key],'scale-mismatch',positive,same);
    const leftEnv=left.environment,rightEnv=right.environment;
    for(const key of ['browserFamily','browserMajor','osFamily','rendererSessionId'])
      compare(leftEnv?.[key],rightEnv?.[key],'runtime-mismatch');
    for(const key of ['colorScheme','reducedMotion','locale'])
      compare(leftEnv?.[key],rightEnv?.[key],'preferences-mismatch');
    if(JSON.stringify(scrollAndPosition(left))!==JSON.stringify(scrollAndPosition(right)))reasons.add('content-limited');
  }
  if(reference.size&&candidate.size&&
     !sizeAllowed(Math.max(reference.size.width,candidate.size.width),Math.max(reference.size.height,candidate.size.height)))
    reasons.add('image-budget');
  return {
    status:invalidReasons.some(reason=>reasons.has(reason))?'invalid':reasons.size?'reference-only':'comparable',
    reasons:[...reasons].sort()
  };
}

export function comparisonRefs(record) {
  const keys=['schemaVersion','id','createdAt','contentHash','reference','candidate','status','reasons',
    'stateConfirmed','recipe','groupId','groupRevision','variantId'];
  const standalone=record?.groupId===null&&record.groupRevision===null&&record.variantId===null;
  const grouped=typeof record?.groupId==='string'&&uuid.test(record.groupId)&&
    Number.isSafeInteger(record.groupRevision)&&record.groupRevision>0&&
    typeof record.variantId==='string'&&uuid.test(record.variantId);
  if(!exact(record,keys)||record.schemaVersion!==1||typeof record.id!=='string'||!uuid.test(record.id)||
    typeof record.contentHash!=='string'||!hash.test(record.contentHash)||
    typeof record.createdAt!=='string'||!Number.isFinite(Date.parse(record.createdAt))||
    new Date(record.createdAt).toISOString()!==record.createdAt||
    !isCaptureRef(record.reference)||!isCaptureRef(record.candidate)||record.reference.captureId===record.candidate.captureId||
    !['comparable','reference-only'].includes(record.status)||typeof record.stateConfirmed!=='boolean'||
    !Array.isArray(record.reasons)||new Set(record.reasons).size!==record.reasons.length||
    !record.reasons.every(reason=>referenceReasons.includes(reason))||
    (record.status==='comparable'&&(!record.stateConfirmed||record.reasons.length))||
    (record.status==='reference-only'&&!record.reasons.length)||
    !exact(record.recipe,Object.keys(COMPARISON_RECIPE))||typeof record.recipe.algorithmVersion!=='string'||
    (!standalone&&!grouped)) {
    throw new Error('Dữ liệu cặp so sánh không hợp lệ.');
  }
  return [record.reference,record.candidate];
}

export async function comparisonHash(record) {
  const {contentHash,...projection}=record;
  const hash=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(canonicalCaptureJSON(projection)));
  return [...new Uint8Array(hash)].map(byte=>byte.toString(16).padStart(2,'0')).join('');
}

export async function verifyComparison(record) {
  comparisonRefs(record);
  if(await comparisonHash(record)!==record.contentHash)throw new Error('Mã băm cặp so sánh sai.');
  if(!currentRecipe(record.recipe))throw new Error('Studio chưa hỗ trợ công thức pixel của cặp này.');
  return record;
}
