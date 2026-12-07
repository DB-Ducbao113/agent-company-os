import {buildVerifiedCaptureBrief,buildVerifiedCapturePack} from './capture-pack.js';
import {readCaptureBundle} from './db.js';
import {restoreCaptureV2} from './capture-v2.js';
import {canCheckReferenceReplay,replayCanvasSource,shouldUseReferenceReplay} from './reference-replay.js';
import {mountCaptureSetup} from './studio-setup.js';

const $=id=>document.getElementById(id);
const inSidePanel=location.search==='?panel';
let panelWindowId=null;
if(inSidePanel)document.documentElement.classList.add('side-panel');
let capture=null;
let captureBundle=null;
let replayPreview=null;
let currentTab='reference';
let busy=false;
let pendingOrigins=[];
const actionIds=['copyPrompt','exportZip','sendMcp','embedAssets','saveMhtml'];

function message(text,kind='info'){
  const el=$('message');el.textContent=text;el.className=`message ${kind}`;el.hidden=!text;
}
function setBusy(value,text=''){
  busy=value;
  const unavailable=value||!captureMatchesRoute();
  actionIds.forEach(id=>$(id).disabled=unavailable);
  $('downloadMhtml').disabled=unavailable||!capture?.mhtmlText;
  if(text)message(text,value?'working':'info');
}
async function send(type,payload={}){
  const result=await chrome.runtime.sendMessage({type,...payload,...(inSidePanel?{windowId:panelWindowId}:{})});
  if(!result?.ok)throw new Error(result?.error||'Không thực hiện được thao tác.');
  return result;
}
function prettyDate(value){
  const date=new Date(value||Date.now());
  return Number.isNaN(date.getTime())?'—':new Intl.DateTimeFormat('vi-VN',{dateStyle:'medium',timeStyle:'short'}).format(date);
}
function safeUrl(value){try{const u=new URL(value);return ['http:','https:'].includes(u.protocol)?u:null;}catch{return null;}}
function dimensions(){
  const rect=capture?.selection?.rect||{};
  return {width:Math.max(1,Number(capture?.replay?.width||rect.width||capture?.viewport?.width||1280)),height:Math.max(1,Number(capture?.replay?.height||rect.height||capture?.viewport?.height||800))};
}
function assetState(asset){
  if(asset.dataUrl||String(asset.url||'').startsWith('data:')||['embedded','inlined','inline','ready'].includes(asset.status))return 'ready';
  if(['failed','error','missing','blocked'].includes(asset.status))return 'failed';
  return 'external';
}
function styleCounts(){
  const counts={ready:0,external:0,failed:0};
  for(const asset of capture.assets||[])counts[assetState(asset)]++;
  return counts;
}
function renderTokens(){
  $('colorTokens').replaceChildren();$('fontTokens').replaceChildren();
  const colors=capture.tokens?.colors||[];
  for(const item of colors.slice(0,16)){
    const value=typeof item==='string'?item:item.value;
    if(!value||!CSS.supports('color',value))continue;
    const el=document.createElement('span');el.className='color-token';el.style.backgroundColor=value;el.title=`${value}${item.count?` · ${item.count} lần`:''}`;el.setAttribute('aria-label',value);$('colorTokens').append(el);
  }
  const fonts=capture.tokens?.fonts||[];
  for(const item of fonts.slice(0,5)){
    const family=typeof item==='string'?item:item.family||item.value;
    if(!family)continue;
    const el=document.createElement('div');el.className='font-token';el.title=family;
    const strong=document.createElement('strong');strong.textContent=family;el.append(strong);
    if(item.count)el.append(document.createTextNode(` · ${item.count} phần tử`));
    $('fontTokens').append(el);
  }
  if(!colors.length&&!fonts.length){const el=document.createElement('span');el.className='supporting';el.textContent='Không có thông số phong cách trong bản chụp này.';$('fontTokens').append(el);}
}
function renderAssets(){
  const assets=capture.assets||[];const counts=styleCounts();
  $('embeddedCount').textContent=counts.ready;$('externalCount').textContent=counts.external;$('failedCount').textContent=counts.failed;
  const badge=$('assetBadge');
  const done=counts.external===0&&counts.failed===0;
  badge.textContent=assets.length?(done?'ĐÃ NHÚNG':counts.failed?'CẦN KIỂM TRA':'CHƯA ĐỦ'):'KHÔNG CÓ';badge.className=`badge ${done?'ready':'partial'}`;
  $('assetCount').textContent=`${assets.length} tài nguyên`;
  $('embedAssets').textContent=capture.embedded?'Nhúng lại tài nguyên':'Nhúng ảnh & font';
  $('assetRows').replaceChildren();
  for(const asset of assets){
    const tr=document.createElement('tr');const kind=document.createElement('td');kind.textContent=asset.kind||'asset';
    const source=document.createElement('td');source.className='asset-url';const url=safeUrl(asset.url);
    const domain=document.createElement('span');domain.className='asset-domain';domain.textContent=url?url.hostname:String(asset.url||'').startsWith('data:')?'Đã có trong bản chụp':'Nguồn nội bộ';
    const path=document.createElement('span');path.textContent=url?`${url.pathname}${url.search}`:String(asset.url||'').startsWith('data:')?'data:…':String(asset.url||'—').slice(0,220);source.append(domain,path);
    if(asset.reason){const reason=document.createElement('span');reason.className='asset-detail';reason.textContent=asset.reason;source.append(reason);}
    const state=assetState(asset);const status=document.createElement('td');const chip=document.createElement('span');chip.className=`status-chip ${state}`;chip.textContent=state==='ready'?'Đã nhúng':state==='failed'?'Không tải được':'Chưa nhúng';status.append(chip);tr.append(kind,source,status);$('assetRows').append(tr);
  }
  if(!assets.length){const tr=document.createElement('tr');const td=document.createElement('td');td.colSpan=3;td.textContent='Không ghi nhận tài nguyên ngoài trong vùng chụp.';tr.append(td);$('assetRows').append(tr);}
}
function renderWarnings(){
  const warnings=(capture.warnings||[]).map(w=>typeof w==='string'?w:w.message||JSON.stringify(w));
  $('warningCount').textContent=warnings.length;$('warningList').replaceChildren();
  for(const warning of warnings){const li=document.createElement('li');li.textContent=warning;$('warningList').append(li);}
  if(!warnings.length){const li=document.createElement('li');li.className='none';li.textContent='Chưa ghi nhận cảnh báo tự động. Vẫn cần đối chiếu bản dựng với ảnh tham chiếu.';$('warningList').append(li);}
}
function fitReplay(){
  if(!capture||currentTab!=='replay')return;
  const panel=$('replayPanel'),style=getComputedStyle(panel);
  const available=Math.max(1,panel.clientWidth-parseFloat(style.paddingLeft)-parseFloat(style.paddingRight));
  const {width,height}=dimensions();const scale=Math.min(1,available/width);
  const frame=$('replayFrame');frame.style.width=`${width}px`;frame.style.height=`${height}px`;frame.style.transform=`scale(${scale})`;
  $('replayOuter').style.width=`${width*scale}px`;$('replayOuter').style.height=`${height*scale}px`;
  $('scaleLabel').textContent=`Thu phóng ${Math.round(scale*100)}% · vừa khung`;
  $('scaleLabel').title='Tỷ lệ hiển thị bản xem trước. Độ khớp hình ảnh cần được đo riêng bằng ảnh tham chiếu và ảnh bản dựng.';
}
function replayNote(){
  if(replayPreview?.showImage)return 'Ảnh dùng để đối chiếu hình ảnh ở trạng thái đã chụp.';
  if(inSidePanel)return 'HTML theo khung chụp. Ảnh và font có thể thiếu.';
  return 'HTML được đóng băng theo khung nhìn đã chụp. Thiếu font, ảnh hoặc ngữ cảnh bố cục có thể làm kết quả khác ảnh tham chiếu.';
}
function renderReplayView(){
  const available=Boolean(replayPreview?.available),showImage=Boolean(replayPreview?.showImage);
  $('replayViewControls').hidden=!available;
  $('replayViewStatus').textContent=showImage?'Ảnh tham chiếu tĩnh':'HTML cấu trúc';
  $('toggleReplayView').textContent=showImage?'Xem HTML cấu trúc':'Xem ảnh tĩnh';
  $('replayFrame').hidden=showImage;
  $('replayReference')?.toggleAttribute('hidden',!showImage);
  if(currentTab==='replay')$('viewNote').textContent=replayNote();
}
async function inspectReplayView(){
  const preview=replayPreview,bundle=captureBundle,snapshot=capture,epoch=routeEpoch;
  if(!preview||preview.started)return;
  preview.started=true;
  try {
    const {record,resources}=bundle;
    let source;
    if(record.selection.tag==='canvas') {
      const template=document.createElement('template');
      template.innerHTML=snapshot.html;
      const actual=replayCanvasSource(template.content.querySelector('#rl-stage'));
      if(actual&&snapshot.assets.some(asset=>asset.kind==='canvas'&&asset.dataUrl===actual))source=actual;
    }
    const reference=new Uint8Array(await resources.get(record.screenshot.resourceId).blob.arrayBuffer());
    const available=await shouldUseReferenceReplay(record,reference,source);
    if(!available||preview!==replayPreview||epoch!==routeEpoch)return;
    preview.available=preview.showImage=true;
    const image=document.createElement('img');
    image.id='replayReference';
    image.alt='Ảnh tham chiếu tĩnh của vùng đã chụp';
    image.src=snapshot.screenshot.cropDataUrl;
    $('replayOuter').append(image);
    renderReplayView();
    requestAnimationFrame(fitReplay);
  } catch { /* The structural preview is already available. */ }
}
function referenceNote(){
  const status=capture?.captureDiagnostics?.status;
  const partial=capture?.screenshot?.partial;
  if(inSidePanel){
    if(status==='changed')return 'Trang đã thay đổi khi chụp. Hãy chụp lại để đối chiếu.';
    if(partial)return 'Ảnh chỉ ghi phần vùng chọn đang thấy.';
    if(status==='uncertain')return 'Chưa xác nhận trang ổn định khi chụp.';
    return '';
  }
  if(status==='changed')return capture.screenshot===null
    ?'Vùng chụp đã dịch chuyển hoặc đổi kích thước. Hãy chụp lại để lấy ảnh tham chiếu.'
    :'Trang đã thay đổi trong lúc chụp. Chỉ dùng bản chụp này để tham khảo.';
  if(partial)return 'Ảnh chỉ ghi phần vùng chọn đang nhìn thấy. Hãy đưa cả vùng vào khung nhìn để chụp đủ.';
  if(status==='uncertain')return 'Chưa xác nhận trang ổn định lúc chụp. Kiểm tra ảnh, font và nội dung động.';
  if(status==='stable')return 'Không phát hiện thay đổi trong lúc đo và chụp. Dùng ảnh để đối chiếu với bản dựng.';
  return 'Ảnh là mốc đối chiếu. Bản dựng HTML tái hiện trạng thái và khung nhìn đã chụp.';
}
function selectTab(tab){
  currentTab=tab;
  for(const el of document.querySelectorAll('.tab')){const active=el.dataset.tab===tab;el.classList.toggle('active',active);el.setAttribute('aria-selected',String(active));el.tabIndex=active?0:-1;}
  for(const name of ['reference','replay','data'])$(`${name}Panel`).hidden=name!==tab;
  $('scaleLabel').textContent=tab==='reference'?'Vừa khung':tab==='data'?'Dữ liệu đã ghi':'';
  if(capture){const rect=tab==='reference'&&capture.screenshot?.clipCss?capture.screenshot.clipCss:capture.selection?.rect||capture.viewport||{};$('dimensionsLabel').textContent=`${Math.round(rect.width||0)} × ${Math.round(rect.height||0)} CSS px${tab==='reference'&&capture.screenshot?.partial?' · phần nhìn thấy':''}`;}
  const note=tab==='replay'?replayNote():tab==='data'
    ? inSidePanel?'':'Dữ liệu dùng để dựng lại và kiểm tra. Không khôi phục được mã nguồn ứng dụng hoặc logic máy chủ.'
    :referenceNote();
  $('viewNote').textContent=note;
  $('viewNote').hidden=!note;
  if(tab==='replay')void inspectReplayView();
  requestAnimationFrame(fitReplay);
}
function render(){
  const scroll=window.scrollY;
  $('captureTitle').textContent=capture.title||'Bản chụp không có tiêu đề';document.title=`${capture.title||'Bản chụp'} — Skills IT`;
  $('captureTitle').title=$('captureTitle').textContent;
  $('captureSource').textContent=capture.url||'';
  $('captureSource').title=capture.url||'';
  $('compareCapture').href='#compare/from/'+encodeURIComponent(capture.id);
  $('groupCapture').href='#groups/new/'+encodeURIComponent(capture.id);
  $('groupCapture').textContent='Tạo bộ tham chiếu';
  $('captureDate').textContent=prettyDate(capture.readiness?.observations?.screenshotAt||capture.createdAt);
  const viewport=capture.viewport||{};const rect=capture.selection?.rect||{};
  $('metricViewport').textContent=`${Math.round(viewport.width||0)} × ${Math.round(viewport.height||0)}`;
  $('metricNodes').textContent=String(capture.selection?.nodeCount??capture.nodes?.length??0);
  $('metricSelection').textContent=`${Math.round(rect.width||0)} × ${Math.round(rect.height||0)}`;
  $('metricDpr').textContent=String(viewport.dpr??'—');
  $('selectionLabel').textContent=inSidePanel
    ? capture.selection?.mode==='page'?'Trang':'Vùng'
    : `${capture.selection?.tag||'page'} · ${capture.id||''}`;
  $('dimensionsLabel').textContent=`${Math.round(rect.width||viewport.width||0)} × ${Math.round(rect.height||viewport.height||0)} CSS px`;
  const screenshot=capture.screenshot?.cropDataUrl;
  $('referenceImage').hidden=!screenshot;$('referenceEmpty').hidden=!!screenshot;
  if(screenshot){$('referenceImage').src=screenshot;$('referenceImage').style.width=`${Math.max(1,Number(capture.screenshot?.clipCss?.width||capture.selection?.rect?.width||dimensions().width))}px`;}
  else {
    const observations=capture.captureDiagnostics?.observations;
    const detail=observations?.scrollChanged
      ? 'Trang đã cuộn trong lúc chụp. Đưa vùng vào khung nhìn, đợi cuộn dừng rồi chụp lại.'
      : observations?.geometryChanged
        ? 'Vùng chọn đã dịch chuyển trong lúc chụp. Đợi ảnh và bố cục ổn định rồi chụp lại.'
        : 'Không có ảnh cắt hợp lệ để đối chiếu. Đưa vùng cần ghi vào khung nhìn rồi chụp lại.';
    $('referenceImage').removeAttribute('src');
    $('referenceEmpty').querySelector('h2').textContent='Chưa có ảnh tham chiếu của vùng chọn';
    $('referenceEmpty').querySelector('p').textContent=detail;
  }
  // The sandbox intentionally grants no permissions. Captured scripts cannot execute.
  $('replayFrame').srcdoc=capture.html||'<!doctype html><html lang="vi"><body><p>Không có bản dựng HTML.</p></body></html>';
  replayPreview=canCheckReferenceReplay(captureBundle?.record)?{started:false,available:false,showImage:false}:null;
  $('replayReference')?.remove();
  renderReplayView();
  renderAssets();renderWarnings();renderTokens();
  const json={schemaVersion:capture.schemaVersion,id:capture.id,derivedFromId:capture.derivedFromId??null,
    contentHash:capture.contentHash??null,title:capture.title,url:capture.url,createdAt:capture.createdAt,
    viewport:capture.viewport,environment:capture.environment??null,selection:capture.selection,replay:capture.replay,
    metrics:capture.metrics,tokens:capture.tokens,warnings:capture.warnings,
    readiness:capture.captureDiagnostics??null,fontFaceCount:capture.fontFaces?.length||0,
    stylesheetCount:capture.stylesheets?.length||0,assetCount:capture.assets?.length||0};
  $('metadataJson').textContent=JSON.stringify(json,null,2);
  $('exportZip').textContent=screenshot?(inSidePanel?'Tải ZIP':'Tải gói ZIP'):(inSidePanel?'Xuất chẩn đoán':'Xuất dữ liệu chẩn đoán');
  $('downloadMhtml').hidden=!capture.mhtmlText;
  $('mhtmlStatus').textContent=capture.mhtmlText?'Đã tạo bản lưu riêng.':'Cần giữ tab nguồn đang mở.';
  $('saveMhtml').textContent=capture.mhtmlText?'Cập nhật MHTML toàn trang':'Lưu MHTML toàn trang';
  setBusy(busy);selectTab(currentTab);requestAnimationFrame(()=>window.scrollTo({top:scroll}));
}
function captureIdFromHash(){
  const value=location.hash.slice(1);
  try {return decodeURIComponent(value);} catch {return value;}
}
function captureMatchesRoute(){
  return capture!==null&&capture.id===captureIdFromHash();
}
async function loadCapture(id=captureIdFromHash()||capture?.id||undefined){
  const epoch=routeEpoch, hash=location.hash;
  const bundle=await readCaptureBundle(id);
  if(!bundle)throw new Error('Không tìm thấy bản chụp. Mở extension trên trang nguồn và ghi lại giao diện trước.');
  const next=bundle.record.schemaVersion===2?await restoreCaptureV2(bundle):bundle.record;
  if(epoch!==routeEpoch||location.hash!==hash)return;
  if(inSidePanel&&next.id!==capture?.id){
    currentTab='reference';
    message('');
  }
  capture=next;
  captureBundle=bundle.record.schemaVersion===2?bundle:null;
  if(capture.id&&captureIdFromHash()!==capture.id)history.replaceState(null,'','#'+encodeURIComponent(capture.id));
  render();
}
function download(blob,name){
  const url=URL.createObjectURL(blob);const anchor=document.createElement('a');anchor.href=url;anchor.download=name;document.body.append(anchor);anchor.click();anchor.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);
}
function collectOrigins(){
  const urls=[...(capture.assets||[]).filter(a=>assetState(a)!=='ready').map(a=>a.url),...(capture.stylesheets||[]).map(s=>typeof s==='string'?s:s.url||s.href)];
  return [...new Set(urls.map(safeUrl).filter(Boolean).map(u=>`${u.origin}/*`))].sort();
}
async function embedAssets(){
  if(busy)return;
  $('confirmEmbed').disabled=true;
  try{
    // Request at the start of this click handler to preserve Chrome's user gesture.
    const allowed=pendingOrigins.length?await chrome.permissions.request({origins:pendingOrigins}):true;
    $('permissionDialog').close();
    if(!allowed){message('Bạn chưa cấp quyền tải tài nguyên. Bản chụp vẫn dùng được để xuất ảnh và dữ liệu.');return;}
    setBusy(true,'Đang tải và nhúng ảnh, font cùng các tài nguyên được phép…');
    const result=await send('EMBED_ASSETS',{id:capture.id});
    await loadCapture(result.id||result.capture?.id);
    const counts=styleCounts();const needsPermission=(capture.assets||[]).some(a=>String(a.reason||'').includes('Chưa cấp quyền'));
    message(`Đã nhúng ${counts.ready} tài nguyên. ${counts.external+counts.failed} tài nguyên còn thiếu hoặc chưa tải được. ${needsPermission?'Stylesheet vừa tìm thêm nguồn tài nguyên. Bấm Nhúng ảnh & font lần nữa để xem và cấp quyền cho các tên miền mới.':'Hãy kiểm tra bản dựng HTML.'}`);
  }catch(error){message(error.message||String(error),'error');}
  finally{$('confirmEmbed').disabled=false;setBusy(false);}
}

document.querySelectorAll('.tab').forEach(button=>button.addEventListener('click',()=>selectTab(button.dataset.tab)));
$('toggleReplayView').addEventListener('click',()=>{
  if(!replayPreview?.available)return;
  replayPreview.showImage=!replayPreview.showImage;
  renderReplayView();
  requestAnimationFrame(fitReplay);
});
document.querySelector('.tabs').addEventListener('keydown',event=>{
  const tabs=[...document.querySelectorAll('.tab')];const index=tabs.indexOf(document.activeElement);if(index<0)return;
  let next=index;if(event.key==='ArrowRight')next=(index+1)%tabs.length;else if(event.key==='ArrowLeft')next=(index+tabs.length-1)%tabs.length;else if(event.key==='Home')next=0;else if(event.key==='End')next=tabs.length-1;else return;
  event.preventDefault();selectTab(tabs[next].dataset.tab);tabs[next].focus();
});
$('exportZip').addEventListener('click',async()=>{
  if(!captureMatchesRoute()||busy)return;setBusy(true,'Đang đóng gói ảnh tham chiếu, bản dựng và dữ liệu…');
  try{
    const pack=await buildVerifiedCapturePack(captureBundle||capture);
    download(pack.blob,pack.name);
    message(pack.diagnostic?'Đã mở tải xuống gói chẩn đoán. Cần chụp lại ảnh để đối chiếu.':'Đã mở tải xuống gói ZIP. Xem README và danh sách tài nguyên trong gói.');
  }
  catch(error){message(error.message||String(error),'error');}finally{setBusy(false);}
});
$('sendMcp').addEventListener('click',async()=>{
  if(!inSidePanel||!captureMatchesRoute()||busy)return;
  const id=capture.id, snapshot=captureBundle||capture, epoch=routeEpoch;
  setBusy(true,'Đang gửi bản chụp…');
  try {
    const granted=await chrome.permissions.request({permissions:['nativeMessaging']});
    if(epoch!==routeEpoch)return;
    if(!granted){message('Bạn chưa cấp quyền kết nối MCP. Có thể tải ZIP.');return;}
    const {sendFromPanel}=await import('./mcp-bridge.js');
    const pack=await buildVerifiedCapturePack(snapshot);
    if(epoch!==routeEpoch)return;
    const stored=await sendFromPanel(id,pack.blob);
    if(epoch===routeEpoch)message(stored.duplicate?'Bản chụp đã có trong MCP.':'Đã lưu bản chụp cho MCP.');
  } catch(error) {
    if(epoch===routeEpoch)message(`Chưa gửi được. Kiểm tra cầu nối MCP hoặc tải ZIP. ${error.message||error}`,'error');
  } finally {
    setBusy(false);
  }
});
$('copyPrompt').addEventListener('click',async()=>{
  if(!captureMatchesRoute()||busy)return;
  try{const prompt=await buildVerifiedCaptureBrief(captureBundle||capture);await navigator.clipboard.writeText(prompt);message('Đã sao chép hướng dẫn AI. Gửi kèm gói tham chiếu khi dựng lại giao diện.');}
  catch(error){message(`Không sao chép được: ${error.message||error}. Hướng dẫn vẫn có trong gói ZIP.`,'error');}
});
$('embedAssets').addEventListener('click',()=>{
  if(!capture||busy)return;pendingOrigins=collectOrigins();$('originList').replaceChildren();
  for(const origin of pendingOrigins){const li=document.createElement('li');li.textContent=origin;$('originList').append(li);}
  if(!pendingOrigins.length){const li=document.createElement('li');li.textContent='Không cần thêm tên miền.';$('originList').append(li);}
  $('permissionDialog').showModal();
});
$('confirmEmbed').addEventListener('click',embedAssets);
$('saveMhtml').addEventListener('click',async()=>{
  if(!capture||busy)return;
  try{
    const allowed=await chrome.permissions.request({permissions:['pageCapture']});
    if(!allowed){message('Chưa cấp quyền lưu toàn trang. Các phần khác của gói vẫn giữ nguyên.');return;}
    setBusy(true,'Đang lưu MHTML của toàn bộ trang nguồn…');
    await send('SAVE_MHTML',{id:capture.id});await loadCapture();message('Đã tạo bản lưu MHTML toàn trang. Xem lại nội dung trước khi chia sẻ tệp riêng.');
  }catch(error){message(error.message||String(error),'error');}finally{setBusy(false);}
});
$('downloadMhtml').addEventListener('click',()=>{
  if(busy||!capture?.mhtmlText)return;
  const id=String(capture.id).replace(/[^a-zA-Z0-9_-]/g,'-').slice(0,100);
  download(new Blob([capture.mhtmlText],{type:'multipart/related'}),`rebuild-lens-full-page-${id}.mhtml`);
  message('Đã mở tải xuống bản lưu MHTML toàn trang.');
});
window.addEventListener('resize',fitReplay);
let routeEpoch = 0;
let closeWorkspace;
function closePanelTools(restoreFocus=false) {
  for(const tools of document.querySelectorAll('.studio-tools[open]')) {
    if(restoreFocus&&tools.contains(document.activeElement))tools.querySelector('summary').focus();
    tools.open=false;
  }
}

async function showWorkspace() {
  const epoch = ++routeEpoch;
  setBusy(busy);
  if(inSidePanel){
    window.scrollTo(0,0);
    closePanelTools();
    $('capture-details').open=false;
  }
  closeWorkspace?.();
  closeWorkspace=null;
  const setupRoute=location.hash==='#setup';
  const comparisonRoute=/^#compare(?:\/|$)/.test(location.hash);
  const groupRoute=/^#groups(?:\/|$)/.test(location.hash);
  $('comparison-workspace').hidden=!comparisonRoute;
  $('groups-workspace').hidden=!groupRoute;
  $('setup-workspace').hidden=!setupRoute;
  $('setup-nav').toggleAttribute('hidden',setupRoute);
  $('analysis-capture-nav').toggleAttribute('hidden',setupRoute);
  if(groupRoute)$('groups-nav').setAttribute('aria-current','page');
  else $('groups-nav').removeAttribute('aria-current');
  if(setupRoute||comparisonRoute||groupRoute) {
    $('analysis-workspace').hidden=$('capture-workspace').hidden=$('capture-header-actions').hidden=true;
    $('analysis-navigation').hidden=false;
    document.querySelector('.header-label').textContent=setupRoute?'Studio':groupRoute?'Bộ tham chiếu':'So sánh ảnh chụp';
    if(setupRoute) {
      closeWorkspace=mountCaptureSetup($('setup-workspace'),send,panelWindowId);
      $('setup-heading').focus({preventScroll:true});
    } else if(groupRoute) {
      const {mountGroups}=await import('./studio-groups.js');
      if(epoch===routeEpoch)closeWorkspace=mountGroups($('groups-workspace'),location.hash);
    } else {
      const {mountComparison}=await import('./studio-comparison.js');
      if(epoch===routeEpoch)closeWorkspace=mountComparison($('comparison-workspace'),location.hash);
    }
    return;
  }
  const analysisModule = location.hash.startsWith('#analysis') || location.hash.startsWith('#saved-analysis')
    ? await import('./studio-analysis.js') : null;
  if (epoch !== routeEpoch) return;
  const route = analysisModule?.analysisRoute(location.hash);
  $('analysis-workspace').hidden = $('analysis-navigation').hidden = !route;
  $('capture-workspace').hidden = $('capture-header-actions').hidden = Boolean(route) || !captureMatchesRoute();
  document.querySelector('.header-label').textContent = route ? 'Phân tích trang' : 'Bản chụp giao diện';
  if (route) {
    await analysisModule.loadAnalysis(route);
  } else {
    const hash=location.hash;
    let failed=false;
    await loadCapture().catch(error=>{
      if(epoch!==routeEpoch||location.hash!==hash)return;
      failed=true;
      capture=null;captureBundle=null;
      replayPreview=null;
      $('referenceImage').hidden=true;$('referenceImage').removeAttribute('src');
      $('replayReference')?.remove();renderReplayView();
      $('replayFrame').removeAttribute('srcdoc');
      $('captureTitle').textContent='Chưa mở được bản chụp';$('captureTitle').removeAttribute('title');$('captureSource').textContent='';$('captureSource').removeAttribute('title');
      $('selectionLabel').textContent='Mở Skills IT trên một trang web để bắt đầu.';message(error.message||String(error),'error');setBusy(false);
      $('groupCapture').href='#groups';$('groupCapture').textContent='Bộ tham chiếu';
    });
    if(epoch===routeEpoch&&(captureMatchesRoute()||failed)){
      $('capture-workspace').hidden=$('capture-header-actions').hidden=false;
    }
  }
}
window.addEventListener('hashchange', showWorkspace);

async function startStudio() {
  if(inSidePanel) {
    $('tabReference').textContent='Ảnh';
    $('tabReplay').textContent='HTML';
    $('sendMcp').hidden=false;
    $('panel-download').append($('exportZip'));
    $('panel-download').hidden=false;
    document.addEventListener('click',event=>{
      if(!event.target.closest('.studio-tools')||event.target.closest('.studio-tools-links .button'))
        closePanelTools(true);
    });
    document.addEventListener('keydown',event=>{
      if(event.key==='Escape'&&document.querySelector('.studio-tools[open]')){
        event.preventDefault();
        closePanelTools(true);
      }
    });
    const {id}=await chrome.windows.getCurrent();
    panelWindowId=id;
    const key='capture-panel:'+id;
    const initial=await chrome.storage.session.get(key);
    history.replaceState(null,'',initial[key]?.route || '#setup');
    chrome.storage.onChanged.addListener((changes,area)=>{
      const route=area==='session'&&changes[key]?.newValue?.route;
      if(route&&location.hash!==route)location.hash=route;
    });
  }
  await showWorkspace();
}
void startStudio().catch(error=>{
  if(inSidePanel) {
    $('capture-workspace').hidden=$('capture-header-actions').hidden=true;
    $('setup-workspace').hidden=false;
    $('setup-source-title').textContent='Chưa mở được panel';
    $('setup-access-text').textContent='Bấm lại Skills IT trên trang nguồn để thử lại.';
  } else message(error.message,'error');
});
