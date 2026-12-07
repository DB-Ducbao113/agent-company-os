import {putCapture,getCapture,pruneCaptures,readCaptureBundle,getCaptureView} from './db.js';
import {createChromeAuditRuntime} from './audit/runtime.js';
import {shouldRouteAudit,classifyAuditSender,auditFailure} from './audit/protocol.js';
import {captureVisiblePng} from './screenshot-capture.js';
import {screenshotViewport} from './screenshot-geometry.js';
import {prepareCaptureV2,restoreCaptureV2} from './capture-v2.js';
import {addMhtmlAttachment,collectUnusedResources,commitCaptureV2} from './audit/resource-repository.js';
import {captureEnvironment,startCaptureLease,rememberCaptureSource,getCaptureSource} from './capture-control.js';
import {acceptReview} from './review-repository.js';
import {activateWorkspaceCapture,bindCapturePanel,captureDestination,captureWorkspaceState,focusWorkspaceSource,openCaptureWorkspace,returnToCaptureWorkspace} from './capture-workspace.js';

const auditRuntime=createChromeAuditRuntime({chromeApi:chrome});
chrome.runtime.onConnect.addListener(auditRuntime.acceptBootstrap);
chrome.action.onClicked.addListener(tab => {
  const opened = chrome.sidePanel.open({windowId:tab.windowId});
  void Promise.all([opened,bindCapturePanel(tab)]).catch(error => console.warn('Skills IT side panel:',error.message));
});

const assetLimit=6*1024*1024, packLimit=32*1024*1024;
const secret=/(?:token|secret|password|authorization|credential|session|signature|api[_-]?key|access[_-]?key|x-amz-|x-goog-)/i;
const errorText=e=>e?.message||String(e);
const captureLimitMessages={
  CAPTURE_NODE_LIMIT:'Vùng vượt giới hạn 1.000 phần tử. Dùng Chọn một thành phần để chụp vùng nhỏ hơn.',
  CAPTURE_BYTE_LIMIT:'Dữ liệu vùng vượt giới hạn 32 MiB. Dùng Chọn một thành phần để chụp vùng nhỏ hơn.'
};
let pendingCapture=false;
let pickerPermit=null;
const pickerKey='capture-workspace:picker';
async function readPicker(){return pickerPermit??(await chrome.storage.session.get(pickerKey))[pickerKey];}
async function clearPicker(){
  pickerPermit=null;
  await chrome.storage.session.remove(pickerKey);
}
function safeRemote(value) {
  try{const u=new URL(value);if(!['https:','http:'].includes(u.protocol)||u.username||u.password||[...u.searchParams.keys()].some(k=>secret.test(k)))return null;return u;}catch{return null;}
}
async function activeTab(){const [tab]=await chrome.tabs.query({active:true,currentWindow:true});if(!tab?.id||!/^https?:|^file:/.test(tab.url||''))throw new Error('Mở một trang web bình thường trước. Chrome không cho chụp trang nội bộ / Web Store.');return tab;}
function mainDocument(result, expected) {
  if (result?.frameId!==0 || typeof result.documentId!=='string' || !result.documentId ||
      (expected && result.documentId!==expected)) throw new Error('Trang nguồn đã thay đổi. Mở lại và chụp lại.');
  return result.documentId;
}
async function ensureCaptureScript(tabId,expectedDocumentId){
  const target=expectedDocumentId?{tabId,documentIds:[expectedDocumentId]}:{tabId};
  const [injected]=await chrome.scripting.executeScript({target,files:['capture.js']});
  return mainDocument(injected,expectedDocumentId);
}
async function openStudio(id){const hash=id?'#'+id:'';await chrome.tabs.create({url:chrome.runtime.getURL('studio.html')+hash});}
async function assertActive(tabId,windowId){const tabs=await chrome.tabs.query({active:true,windowId});if(tabs[0]?.id!==tabId)throw new Error('Bạn đã chuyển tab trong lúc chụp. Mở lại trang và thử lại.');}
async function captureObservation(tabId,documentId,captureId){
  const [entry]=await chrome.scripting.executeScript({
    target:{tabId,documentIds:[documentId]},args:[captureId],
    func:id=>window.__REBUILD_LENS__.inspectCapture(id)
  });
  mainDocument(entry,documentId);
  if(!entry.result?.readiness)throw new Error('Không còn dữ liệu quan sát của vùng nguồn. Hãy chụp lại.');
  return entry.result;
}
async function releaseCaptureObservation(tabId,documentId,captureId){
  // The observation also expires in the source document if the worker stopped.
  await chrome.scripting.executeScript({
    target:{tabId,documentIds:[documentId]},args:[captureId],
    func:id=>window.__REBUILD_LENS__?.releaseCapture(id)
  }).catch(()=>{});
}
function equalGeometry(a,b){
  if(!a||!b||!['width','height','scrollX','scrollY'].every(k=>Math.abs(a[k]-b[k])<0.6))return false;
  if(a.dpr!==b.dpr||Boolean(a.visualViewport)!==Boolean(b.visualViewport))return false;
  const v=a.visualViewport,w=b.visualViewport;
  return !v||v.scale===w.scale&&['width','height','offsetLeft','offsetTop'].every(k=>Math.abs(v[k]-w[k])<0.6);
}
async function cropScreenshot(dataUrl,capture){
  const blob=await (await fetch(dataUrl)).blob();const bitmap=await createImageBitmap(blob);
  try {
    const v=screenshotViewport(capture.viewport),r=capture.selection.rect;
    if (![v.width,v.height,r.x,r.y,r.width,r.height].every(Number.isFinite) ||
        v.width<=0 || v.height<=0 || r.width<=0 || r.height<=0) throw new Error('Tọa độ vùng chọn không hợp lệ.');
    const x=Math.max(0,r.x),y=Math.max(0,r.y);
    const w=Math.max(0,Math.min(v.width,r.x+r.width)-x),h=Math.max(0,Math.min(v.height,r.y+r.height)-y);
    const sx=bitmap.width/v.width,sy=bitmap.height/v.height;
    const partial=r.x<0||r.y<0||r.x+r.width>v.width||r.y+r.height>v.height;
    const meta={bitmapWidth:bitmap.width,bitmapHeight:bitmap.height,scaleX:sx,scaleY:sy,clipCss:{x,y,width:w,height:h},partial};
    if(!w||!h)return {cropDataUrl:null,...meta};
    const left=Math.floor(x*sx),top=Math.floor(y*sy);
    const right=Math.min(bitmap.width,Math.ceil((x+w)*sx)),bottom=Math.min(bitmap.height,Math.ceil((y+h)*sy));
    if(right<=left||bottom<=top)return {cropDataUrl:null,...meta};
    const canvas=new OffscreenCanvas(right-left,bottom-top);
    canvas.getContext('2d').drawImage(bitmap,left,top,canvas.width,canvas.height,0,0,canvas.width,canvas.height);
    return {cropDataUrl:await blobToDataUrl(await canvas.convertToBlob({type:'image/png'})),...meta};
  } finally {bitmap.close();}
}
async function completeCapture(capture,tab,documentId,lease,destination){
  if(!capture?.id||!capture.viewport||!capture.html)throw new Error('Gói chụp không hợp lệ.');
  let changed=false;
  const activation=change=>{if(change.windowId===tab.windowId&&change.tabId!==tab.id)changed=true;};
  const navigation=(changedTab,change)=>{if(changedTab===tab.id&&change.status==='loading')changed=true;};
  const fence=async()=>{
    await lease.confirm();
    await assertActive(tab.id,tab.windowId);
    const observed=await captureObservation(tab.id,documentId,capture.id);
    if(changed)throw new Error('Trang nguồn đã thay đổi trong lúc chụp. Hãy thử lại.');
    return observed;
  };
  const matchesSnapshot=observed=>{
    const rect=capture.selection.rect;
    return equalGeometry(capture.viewport,observed.viewport)&&
      ['top','left','bottom','right'].every(edge=>Math.abs(rect[edge]-observed.rect[edge])<=0.5);
  };
  chrome.tabs.onActivated.addListener(activation);
  chrome.tabs.onUpdated.addListener(navigation);
  let image, before, after, screenshotAt, zoomBefore, zoomAfter;
  try {
    if(capture.viewport.visualViewport && capture.viewport.visualViewport.scale!==1)
      throw new Error('Hãy đưa mức thu phóng bằng cử chỉ về 100% rồi chụp lại.');
    await fence();
    await embedLocalImages(capture,tab,documentId);
    image=await captureVisiblePng(chrome,tab.windowId,async()=>{
      zoomBefore=await chrome.tabs.getZoom(tab.id).catch(()=>null);
      before=await fence();
      screenshotAt=new Date().toISOString();
    });
    zoomAfter=await chrome.tabs.getZoom(tab.id).catch(()=>null);
    after=await fence();
  } finally {
    chrome.tabs.onActivated.removeListener(activation);
    chrome.tabs.onUpdated.removeListener(navigation);
    await releaseCaptureObservation(tab.id,documentId,capture.id);
  }
  const readiness=after.readiness;
  readiness.observations.screenshotAt=screenshotAt;
  readiness.observations.viewportChanged ||= zoomBefore!==zoomAfter||
    Object.keys(before.preferences).some(key=>before.preferences[key]!==after.preferences[key]);
  const {geometryChanged,viewportChanged,scrollChanged}=readiness.observations;
  const aligned=!(geometryChanged||viewportChanged||scrollChanged)&&matchesSnapshot(before)&&matchesSnapshot(after);
  capture.screenshot=aligned?await cropScreenshot(image,capture):null;
  if(capture.screenshot?.partial)
    capture.warnings.push('Vùng chọn vượt viewport. Screenshot chỉ bao gồm phần nhìn thấy; HTML có thể bao gồm toàn vùng.');
  if(!aligned) {
    readiness.status='changed';
    capture.warnings.push('Vị trí vùng chụp hoặc khung nhìn đã đổi. Bản này chỉ lưu dữ liệu chẩn đoán.');
  } else if(readiness.status==='changed') {
    capture.warnings.push('Trang đã thay đổi trong lúc lấy số đo và ảnh. Chỉ dùng bản chụp này để tham khảo.');
  } else if(readiness.status==='uncertain') {
    capture.warnings.push('Chưa xác nhận trang ổn định lúc chụp. Kiểm tra ảnh, font hoặc nội dung động và chụp lại nếu cần.');
  }
  capture.captureDiagnostics=readiness;
  capture.warnings.push('Ảnh tham chiếu có thể chứa văn bản/thông tin riêng đang hiển thị. Hãy xem lại trước khi chia sẻ gói xuất.');
  const environment=await captureEnvironment(before.preferences,zoomBefore);
  const bundle=await prepareCaptureV2(capture,environment);
  await lease.confirm();
  const id=await commitCaptureV2(bundle,{assertActive:lease.assertActive});
  await rememberCaptureSource(id,{tabId:tab.id,documentId}).catch(()=>{});
  await tidyCaptures();
  const studioOpened=destination
    ? await returnToCaptureWorkspace(destination,tab.id,'#'+encodeURIComponent(id)).catch(()=>false)
    : await openStudio(id).then(()=>true,()=>false);
  return {ok:true,id,studioOpened};
}
async function tidyCaptures() {
  const pruned=await pruneCaptures().catch(()=>null);
  if(pruned?.deleted)await collectUnusedResources().catch(()=>{});
}
async function blobToDataUrl(blob){const bytes=new Uint8Array(await blob.arrayBuffer());let s='';for(let i=0;i<bytes.length;i+=32768)s+=String.fromCharCode(...bytes.subarray(i,i+32768));return `data:${blob.type||'application/octet-stream'};base64,${btoa(s)}`;}
async function permitted(url){return chrome.permissions.contains({origins:[url.origin+'/*']});}
async function readAsset(url,limit=assetLimit){
  const remote=safeRemote(url);if(!remote)throw new Error('URL bị chặn hoặc chứa thông tin nhạy cảm.');
  if(!await permitted(remote))throw new Error('Chưa cấp quyền cho '+remote.origin);
  const response=await fetch(remote.href,{credentials:'omit',referrerPolicy:'no-referrer',redirect:'error',signal:AbortSignal.timeout(12000),cache:'no-store'});
  return readAssetBody(response,limit);
}
async function readAssetBody(response,limit){
  if(!response.ok)throw new Error(`HTTP ${response.status}`);
  if(Number(response.headers.get('content-length')||0)>limit)throw new Error('Tài nguyên vượt giới hạn kích thước.');
  const reader=response.body?.getReader();let chunks=[],size=0;
  if(reader){while(true){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>limit){await reader.cancel();throw new Error('Tài nguyên vượt giới hạn kích thước.');}chunks.push(value);}}
  else {const bytes=new Uint8Array(await response.arrayBuffer());if(bytes.length>limit)throw new Error('Tài nguyên quá lớn.');chunks=[bytes];size=bytes.length;}
  return {blob:new Blob(chunks,{type:response.headers.get('content-type')?.split(';')[0]||'application/octet-stream'}),bytes:size};
}
async function embedLocalImages(capture,tab,documentId){
  if(!tab.url?.startsWith('file:')||!await chrome.extension.isAllowedFileSchemeAccess())return;
  // Verify the file URLs against images in the browser-owned source document.
  // The message payload alone cannot authorize a local file read.
  const [entry]=await chrome.scripting.executeScript({target:{tabId:tab.id,documentIds:[documentId]},func:()=>
    [...document.images].filter(image=>image.complete&&image.naturalWidth>0).map(image=>image.currentSrc||image.src)
  });
  mainDocument(entry,documentId);
  const visibleSources=new Set(entry.result);
  const deadline=AbortSignal.timeout(4000);
  let totalBytes=capture.assets.reduce((sum,asset)=>sum+(asset.bytes||0),0);
  for(const asset of capture.assets){
    if(asset.dataUrl||asset.kind!=='image'||!asset.url.startsWith('file:')||!visibleSources.has(asset.url))continue;
    try{
      if(deadline.aborted)throw new Error('Hết thời gian nhúng ảnh local.');
      const url=new URL(asset.url);
      if(url.username||url.password||[...url.searchParams.keys()].some(key=>secret.test(key)))continue;
      const limit=Math.min(assetLimit,8*1024*1024-totalBytes);
      if(limit<=0)throw new Error('Đã đạt ngân sách nhúng ảnh local.');
      const response=await fetch(url.href,{credentials:'omit',referrerPolicy:'no-referrer',redirect:'error',signal:deadline,cache:'no-store'});
      const result=await readAssetBody(response,limit);
      if(!/^image\/(?:png|jpeg|gif|webp|avif|svg\+xml)$/.test(result.blob.type))throw new Error('Tệp local không phải ảnh hỗ trợ.');
      asset.dataUrl=await blobToDataUrl(result.blob);asset.bytes=result.bytes;asset.status='embedded';
      asset.fetchedAt=new Date().toISOString();delete asset.reason;totalBytes+=result.bytes;
    }catch(error){asset.status='missing';asset.reason=errorText(error);}
  }
  capture.html=replaceUrls(capture.rawHtml,capture.assets);
  capture.embedded=capture.assets.every(asset=>Boolean(asset.dataUrl));
  if(capture.embedded)capture.warnings=capture.warnings.filter(warning=>warning!=='Ảnh/font bên ngoài chưa được nhúng. Replay mặc định chặn mạng; dùng Nhúng tài nguyên hoặc đối chiếu screenshot.');
}
function absoluteCssUrls(css,base){return css.replace(/url\(\s*(?:"([^"]*)"|'([^']*)'|([^)]*))\s*\)/gi,(_,a,b,c)=>{const raw=(a??b??c??'').trim();if(raw.startsWith('data:'))return `url("${raw}")`;const u=safeRemote(new URL(raw,base).href);return u?`url("${u.href.replace(/"/g,'%22')}")`:'url("data:,")';});}
function fontFaceBlocks(text){
  const blocks=[];const matcher=/@font-face\s*\{/gi;let hit;
  while((hit=matcher.exec(text))){let pos=matcher.lastIndex,level=1,quote=null,escape=false;
    for(;pos<text.length;pos++){const c=text[pos];if(escape){escape=false;continue;}if(c==='\\'){escape=true;continue;}if(quote){if(c===quote)quote=null;continue;}if(c==='"'||c==="'"){quote=c;continue;}if(c==='{')level++;if(c==='}'&&!--level){blocks.push(text.slice(hit.index,pos+1));matcher.lastIndex=pos+1;break;}}
  }return blocks;
}
function replaceUrls(html,assets){
  const mapping=new Map(assets.filter(a=>a.dataUrl).map(a=>[a.url,a.dataUrl]));
  let out=html.replace(/url\(\s*(?:&quot;|"|')?((?:https?:|blob:|file:)[^\s"')<>]*?)(?:&quot;|"|')?\s*\)/gi,(_,u)=>`url(&quot;${mapping.get(u.replaceAll('&amp;','&'))||'data:,'}&quot;)`);
  // Style blocks need literal quotes; attribute entity encoding remains valid either way.
  out=out.replace(/<style>([\s\S]*?)<\/style>/gi,(_,css)=>'<style>'+css.replaceAll('&quot;','"')+'</style>');
  out=out.replace(/\b(src|href|xlink:href)="((?:https?:|blob:|file:)[^"]*)"/gi,(_,attr,u)=>`${attr}="${mapping.get(u.replaceAll('&amp;','&'))||'data:,'}"`);
  return out;
}
async function embedAssets(capture,parent=null){
  if(!capture)throw new Error('Không tìm thấy gói chụp.');
  if(parent&&capture.embedded&&!capture.stylesheets.length)return parent.id;
  if(parent&&capture.embedded&&!capture.stylesheets.length)return parent.id;
  const warnings=new Set(capture.warnings.filter(w=>!/^\d+ tài nguyên chưa nhúng được\.|^Không đọc được một stylesheet để lấy font:|^Stylesheet có @import;/.test(w))),fontCss=[];
  let totalBytes=capture.assets.reduce((n,a)=>n+(a.dataUrl?(a.bytes||Math.ceil(a.dataUrl.length*.75)):0),0);
  for(const sheet of capture.stylesheets.slice(0,16)){
    try{
      if(totalBytes>=packLimit)throw new Error('Đã đạt giới hạn 32 MiB của gói.');
      const result=await readAsset(typeof sheet==='string'?sheet:sheet.url,Math.min(2*1024*1024,packLimit-totalBytes));totalBytes+=result.bytes;
      const css=await result.blob.text();
      if(/@import\b/i.test(css))warnings.add('Stylesheet có @import; các lớp import sâu chưa được tải tự động.');
      for(const raw of fontFaceBlocks(css)){
        const block=absoluteCssUrls(raw,typeof sheet==='string'?sheet:sheet.url);
        fontCss.push(block);
        for(const match of block.matchAll(/url\("(https?:[^"\s]+)"\)/g))if(!capture.assets.some(a=>a.url===match[1]))capture.assets.push({url:match[1],kind:'font',status:'external'});
      }
    }catch(e){warnings.add('Không đọc được một stylesheet để lấy font: '+errorText(e));}
  }
  // Fetch only declared capture asset URLs; do not provide a generic fetch proxy.
  for(const asset of capture.assets){
    if(asset.dataUrl)continue;
    if(totalBytes>=packLimit){asset.status='missing';asset.reason='Đã đạt giới hạn 32 MiB của gói.';continue;}
    try{
      const result=await readAsset(asset.url,Math.min(assetLimit,packLimit-totalBytes));
      const type=result.blob.type;
      if(asset.kind==='image'&&!/^image\//.test(type))throw new Error('Phản hồi không phải ảnh.');
      if(asset.kind==='font'&&!/^(font\/|application\/|binary\/)/.test(type))throw new Error('Phản hồi không phải font.');
      asset.dataUrl=await blobToDataUrl(result.blob);asset.bytes=result.bytes;asset.status='embedded';delete asset.reason;totalBytes+=result.bytes;
    }catch(e){asset.status='missing';asset.reason=errorText(e);}
  }
  let raw=capture.rawHtml;
  if(fontCss.length)raw=raw.replace('</head>',`<style>${fontCss.join('\n').replace(/</g,'\\3c ')}</style></head>`);
  capture.html=replaceUrls(raw,capture.assets);
  const missing=capture.assets.filter(a=>!a.dataUrl);
  capture.embedded=missing.length===0;
  if(missing.length)warnings.add(`${missing.length} tài nguyên chưa nhúng được. Không dùng asset thay thế rồi coi là giống bản gốc.`);
  else warnings.delete('Ảnh/font bên ngoài chưa được nhúng. Replay mặc định chặn mạng; dùng Nhúng tài nguyên hoặc đối chiếu screenshot.');
  capture.warnings=[...warnings];capture.metrics.embeddedBytes=totalBytes;capture.metrics.assetCount=capture.assets.length;
  if(parent) {
    capture.rawHtml=raw;
    const bundle=await prepareCaptureV2(capture,parent.environment,parent);
    const id=await commitCaptureV2(bundle,{parentHash:parent.contentHash});
    const binding=await getCaptureSource(parent.id).catch(()=>null);
    if(binding)await rememberCaptureSource(id,binding).catch(()=>{});
    await tidyCaptures();
    return id;
  }
  await putCapture(capture);return capture;
}
async function saveMhtml(capture){
  if(!capture)throw new Error('Không có gói chụp.');
  if(!await chrome.permissions.contains({permissions:['pageCapture']}))throw new Error('Chưa cấp quyền lưu MHTML.');
  const binding=capture.schemaVersion===2?await getCaptureSource(capture.id):null;
  const sourceId=binding?.tabId??capture.sourceTabId;
  if(!sourceId)throw new Error('Phiên trang nguồn đã kết thúc. Hãy chụp lại để lưu MHTML.');
  const tab=await chrome.tabs.get(sourceId).catch(()=>null);
  if(!tab)throw new Error('Tab nguồn đã đóng.');
  const verifyDocument=async()=>{
    const [entry]=await chrome.scripting.executeScript({
      target:{tabId:sourceId,documentIds:[binding.documentId]},func:()=>true
    });
    mainDocument(entry,binding.documentId);
  };
  if(binding)await verifyDocument();
  else {
    const clean=new URL(tab.url);clean.search='';clean.hash='';
    if(clean.href!==capture.url)throw new Error('Tab nguồn đã chuyển sang trang khác.');
  }
  const blob=await chrome.pageCapture.saveAsMHTML({tabId:tab.id});
  if(!blob)throw new Error('Chrome không trả về bản MHTML.');
  if(blob.size>40*1024*1024)throw new Error('Bản MHTML vượt giới hạn 40 MiB.');
  if(binding) {
    await verifyDocument();
    return {ok:true,attachment:await addMhtmlAttachment(capture.id,blob)};
  }
  capture.mhtmlText=await blob.text();capture.mhtmlCreatedAt=new Date().toISOString();
  capture.warnings.push('MHTML là bản lưu TOÀN trang tại lúc bấm lưu, có thể khác thời điểm chụp vùng và chứa dữ liệu ngoài vùng đã chọn.');
  await putCapture(capture);return {ok:true};
}
chrome.runtime.onMessage.addListener((message,sender,sendResponse)=>{
  if(shouldRouteAudit(message)){
    const respond=value=>{try{sendResponse(value);}catch{ /* The requesting port may already be closed. */ }};
    const response=auditRuntime.dispatch(message,sender);
    response.then(respond,()=>respond(auditFailure(null,'INTERNAL_ERROR')));
    return true;
  }
  (async()=>{
    const source=classifyAuditSender(sender,chrome.runtime.id);
    const fromExtension=source.ok&&source.actor.kind==='ui';
    if(!['COMPLETE_CAPTURE','CANCEL_PICK'].includes(message.type)&&!fromExtension)throw new Error('Chỉ dùng chức năng này từ giao diện Skills IT.');
    if(message.type==='ACCEPT_REVIEW'){
      if(source.actor.page!=='studio')throw new Error('Mở Studio để duyệt bản dựng.');
      const report=await acceptReview(message.reportId,message.expectedContentHash,message.checklistConfirmation);
      return {ok:true,report};
    }
    if(message.type==='GET_CAPTURE'){
      const record=await getCapture(message.id);
      if(!record)return {ok:false,error:'Chưa có bản chụp. Hãy mở một trang web rồi chọn vùng.'};
      const capture=record.schemaVersion===2?await getCaptureView(record.id):record;
      return {ok:true,capture};
    }
    if(message.type==='OPEN_STUDIO'){const capture=await getCapture();await openStudio(capture?.id);return {ok:true};}
    if(message.type==='OPEN_CAPTURE_WORKSPACE'){
      if(source.actor.page!=='popup')throw new Error('Mở Skills IT trên thanh công cụ.');
      return openCaptureWorkspace(message.tabId,message.windowId);
    }
    const workspaceCommand=['GET_CAPTURE_WORKSPACE','FOCUS_WORKSPACE_SOURCE','CANCEL_WORKSPACE_PICK','START_PICK','CAPTURE_PAGE'];
    const destination=fromExtension&&source.actor.page==='studio'&&workspaceCommand.includes(message.type)
      ? await captureDestination(sender,message.windowId) : null;
    if(message.type==='GET_CAPTURE_WORKSPACE'||message.type==='FOCUS_WORKSPACE_SOURCE'){
      if(!destination)throw new Error('Mở Studio để quản lý trang nguồn.');
      if(message.type==='FOCUS_WORKSPACE_SOURCE')return focusWorkspaceSource(destination);
      const [workspace,permit]=await Promise.all([captureWorkspaceState(destination),readPicker()]);
      const picking=permit?.destination?.id===destination.id&&permit.tabId===workspace.source?.tabId&&
        permit.documentId===workspace.documentId&&permit.expiresAt>Date.now();
      return {ok:true,workspace,picking};
    }
    if(message.type==='CANCEL_WORKSPACE_PICK'){
      if(!destination || pendingCapture)throw new Error('Hãy đợi thao tác hiện tại hoàn tất.');
      pendingCapture=true;
      try {
        const permit=await readPicker();
        if(permit?.destination?.id!==destination.id)return {ok:true};
        await clearPicker();
        await chrome.scripting.executeScript({
          target:{tabId:permit.tabId,documentIds:[permit.documentId]},func:()=>window.__REBUILD_LENS__?.cancel()
        }).catch(()=>{});
        await returnToCaptureWorkspace(destination,permit.tabId,'#setup','Đã dừng chọn vùng. Bạn có thể chụp lại.');
        return {ok:true};
      } finally {pendingCapture=false;}
    }
    if((message.type==='START_PICK'||message.type==='CAPTURE_PAGE')&&source.actor.page==='studio'&&!destination)
      throw new Error('Mở Studio trong một tab để chụp.');
    if(message.type==='START_PICK'){
      if(pendingCapture)throw new Error('Đang chụp một vùng khác.');
      pendingCapture=true;
      let tab;
      try {
        const selected=destination ? await activateWorkspaceCapture(destination,message.documentId) : {tab:await activeTab()};
        tab=selected.tab;
        const documentId=await ensureCaptureScript(tab.id,selected.documentId);
        const permit={token:crypto.randomUUID(),tabId:tab.id,windowId:tab.windowId,documentId,
          expiresAt:Date.now()+120000,destination};
        await assertActive(tab.id,tab.windowId);
        await clearPicker();
        if(destination)await chrome.storage.session.set({[pickerKey]:permit});
        else pickerPermit=permit;
        const [entry]=await chrome.scripting.executeScript({
          target:{tabId:tab.id,documentIds:[documentId]},args:[permit.token,Boolean(destination)],
          func:(token,fromStudio)=>window.__REBUILD_LENS__.startPicker(token,fromStudio)
        });
        mainDocument(entry,documentId);
        return {ok:true};
      } catch(error) {
        await clearPicker().catch(()=>{});
        if(destination&&tab)await returnToCaptureWorkspace(destination,tab.id,'#setup').catch(()=>{});
        throw error;
      } finally {pendingCapture=false;}
    }
    if(message.type==='CAPTURE_PAGE'){
      if(pendingCapture)throw new Error('Đang chụp một vùng khác.');pendingCapture=true;
      let lease, tab;
      try {
        const selected=destination ? await activateWorkspaceCapture(destination,message.documentId) : {tab:await activeTab()};
        tab=selected.tab;
        const documentId=await ensureCaptureScript(tab.id,selected.documentId);
        await clearPicker();
        lease=await startCaptureLease(tab,documentId);
        const [result]=await chrome.scripting.executeScript({
          target:{tabId:tab.id,documentIds:[documentId]},
          func:async()=>{
            try {return {capture:await window.__REBUILD_LENS__.capturePage()};}
            catch(error) {
              if(error?.code==='CAPTURE_NODE_LIMIT'||error?.code==='CAPTURE_BYTE_LIMIT')return {code:error.code};
              throw error;
            }
          }
        });
        mainDocument(result,documentId);
        const code=result.result?.code;
        if(Object.hasOwn(captureLimitMessages,code)){
          if(destination)await returnToCaptureWorkspace(destination,tab.id,'#setup').catch(()=>{});
          return {ok:false,code,error:captureLimitMessages[code]};
        }
        return await completeCapture(result.result?.capture,tab,documentId,lease,destination);
      } catch(error) {
        if(destination&&tab)await returnToCaptureWorkspace(destination,tab.id,'#setup').catch(()=>{});
        throw error;
      } finally {await lease?.release();pendingCapture=false;}
    }
    if(message.type==='COMPLETE_CAPTURE'||message.type==='CANCEL_PICK'){
      if(sender.id!==chrome.runtime.id||!sender.tab||sender.documentLifecycle==='prerender')throw new Error('Nguồn gửi không hợp lệ.');
      const documentId=mainDocument(sender);
      if(pendingCapture)throw new Error('Đang chụp một vùng khác.');
      pendingCapture=true;
      let lease, permit;
      try {
        const candidate=await readPicker();
        if(!candidate||candidate.token!==message.token||candidate.documentId!==documentId||
           candidate.tabId!==sender.tab.id||candidate.windowId!==sender.tab.windowId)
          throw new Error('Phiên chọn vùng đã hết hạn. Hãy chọn vùng lại.');
        permit=candidate;
        await clearPicker();
        if(message.type==='CANCEL_PICK'){
          const notice=message.failed?'Chưa chụp được vùng đã chọn. Hãy thử lại.':'Đã dừng chọn vùng. Bạn có thể chụp lại.';
          if(permit.destination)await returnToCaptureWorkspace(permit.destination,sender.tab.id,'#setup',notice).catch(()=>{});
          return {ok:true};
        }
        if(permit.expiresAt<=Date.now())throw new Error('Phiên chọn vùng đã hết hạn. Hãy chọn vùng lại.');
        lease=await startCaptureLease(sender.tab,documentId);
        return await completeCapture(message.capture,sender.tab,documentId,lease,permit.destination);
      } catch(error) {
        if(permit?.destination)await returnToCaptureWorkspace(permit.destination,sender.tab.id,'#setup',errorText(error)).catch(()=>{});
        throw error;
      } finally {await lease?.release();pendingCapture=false;}
    }
    if(message.type==='EMBED_ASSETS'){
      const bundle=await readCaptureBundle(message.id);
      if(!bundle)throw new Error('Không tìm thấy gói chụp.');
      if(bundle.record.schemaVersion===2) {
        const capture=await restoreCaptureV2({...bundle,attachment:null});
        return {ok:true,id:await embedAssets(capture,bundle.record)};
      }
      return {ok:true,capture:await embedAssets(bundle.record)};
    }
    if(message.type==='SAVE_MHTML')return saveMhtml(await getCapture(message.id));
    throw new Error('Yêu cầu không được hỗ trợ.');
  })().then(sendResponse).catch(e=>sendResponse({ok:false,error:errorText(e)}));
  return true;
});
