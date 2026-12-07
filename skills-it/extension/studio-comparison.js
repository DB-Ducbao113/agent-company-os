import {comparisonPreflight,isLoopbackCapture} from './comparison-record.js';
import {listComparisonCaptures,listComparisons,loadComparison,prepareComparison,saveComparison} from './comparison-repository.js';
import {isGroupId,isGroupRevision} from './group-record.js';
import {loadGroupRevision} from './group-repository.js';
import {mountRepair} from './studio-repair.js';

const labels={
  'capture-missing':'Không tìm thấy một trong hai bản chụp.',
  'schema-unsupported':'Phiên bản bản chụp chưa được hỗ trợ.',
  'hash-mismatch':'Mã băm bản chụp hoặc ảnh đã thay đổi.',
  'screenshot-missing':'Một bản chụp thiếu ảnh tham chiếu.',
  'image-decode-failed':'Ảnh PNG bị hỏng hoặc có kích thước khác dữ liệu đã lưu.',
  'geometry-invalid':'Thông số vùng cắt ảnh không hợp lệ.',
  'partial-capture':'Một ảnh chỉ bao phủ phần đang nhìn thấy.',
  'metadata-unknown':'Thiếu thông tin môi trường hoặc tỷ lệ điểm ảnh. Hãy chụp lại bằng Capture v2.',
  'viewport-mismatch':'Hai khung nhìn khác kích thước.',
  'dpr-mismatch':'Hai ảnh có DPR khác nhau.',
  'zoom-mismatch':'Mức thu phóng trình duyệt khác nhau.',
  'scale-mismatch':'Tỷ lệ pixel ảnh trên mỗi CSS pixel khác nhau.',
  'runtime-mismatch':'Hai ảnh được chụp trong môi trường hoặc phiên trình duyệt khác nhau.',
  'preferences-mismatch':'Chế độ màu, giảm chuyển động hoặc ngôn ngữ khác nhau.',
  'readiness-not-stable':'Một trang thay đổi hoặc chưa xác nhận ổn định lúc chụp.',
  'state-unconfirmed':'Chưa xác nhận hai ảnh cùng vùng và trạng thái.',
  'content-limited':'Nội dung nhúng hoặc trạng thái cuộn, sticky hay fixed cần kiểm tra lại.',
  'image-budget':'Vùng ảnh kết hợp vượt giới hạn. Hãy chụp vùng nhỏ hơn.',
  'candidate-not-loopback':'Bản dựng cần được chụp từ localhost, 127.0.0.1 hoặc [::1].'
};
const statusLabels={comparable:'Đủ điều kiện so sánh','reference-only':'Chỉ xem tham khảo',invalid:'Không thể đối chiếu'};
const readinessLabels={stable:'Ổn định',uncertain:'Chưa xác nhận ổn định',changed:'Đã thay đổi'};
const dateFormat=new Intl.DateTimeFormat('vi-VN',{dateStyle:'short',timeStyle:'short'});
const numberFormat=new Intl.NumberFormat('vi-VN',{maximumFractionDigits:2});

function element(tag,text,className) {
  const node=document.createElement(tag);
  if(text)node.textContent=text;
  if(className)node.className=className;
  return node;
}
function time(value) {
  const date=new Date(value);
  return value&&Number.isFinite(date.getTime())?dateFormat.format(date):'Chưa ghi thời gian';
}
function sourceName(record) {
  return typeof record.title==='string'&&record.title?record.title:record.url||'Bản chụp';
}
function dimensions(record) {
  const viewport=record.viewport;
  return viewport?.width&&viewport?.height?viewport.width+' × '+viewport.height+' CSS px':'Chưa ghi khung nhìn';
}

export function mountComparison(root,hash) {
  const $=id=>root.querySelector('#compare-'+id);
  const lifetime=new AbortController();
  const events={signal:lifetime.signal};
  const from=hash.startsWith('#compare/from/')?decodeRoute(hash.slice('#compare/from/'.length)):null;
  const [,route,first,second,third]=hash.split('/');
  const pairId=route==='pair'?first:null;
  const reviewId=pairId&&second==='review'?third:null;
  let slot=null;
  let lockedReference=null;
  const buttons=[...root.querySelectorAll('[data-compare-mode]')];
  let generation=0;
  let prepared=null;
  let worker=null;
  let runToken=null;
  let analysis=null;
  let displayMode='side';
  const urls=new Map();
  const repair=mountRepair(root.querySelector('#repair-workspace'),lifetime.signal,()=>{
    displayMode='diff';
    renderImages();
    return $('images').querySelector('img');
  });
  root.querySelector('h1').tabIndex=-1;
  root.querySelector('h1').focus();
  document.title='So sánh ảnh chụp — Skills IT';
  $('form').hidden=Boolean(pairId);
  $('new').hidden=!pairId;
  $('group-context').hidden=$('group-back').hidden=true;
  $('results').hidden=true;
  $('confirm').checked=false;
  $('zoom').value='fit';
  $('save').disabled=true;
  $('reference').disabled=$('candidate').disabled=$('confirm').disabled=false;
  $('history').replaceChildren(new Option('Chọn cặp để mở',''));
  $('reference').replaceChildren(new Option('Chọn bản gốc',''));
  $('candidate').replaceChildren(new Option('Chọn bản dựng',''));
  setMessage('Đang đọc bản chụp…','working');

  function decodeRoute(value) {
    try {return decodeURIComponent(value);} catch {return null;}
  }
  function setMessage(text,kind='') {
    $('message').hidden=!text;
    $('message').textContent=text;
    $('message').className='message '+kind;
  }
  async function setGroupContext(context) {
    const {groupId,groupRevision,variantId}=context;
    const group=await loadGroupRevision(groupId,groupRevision);
    if(lifetime.signal.aborted)return;
    const variant=group.variants.find(item=>item.id===variantId);
    if(!variant)throw new Error('Không tìm thấy mục trong phiên bản bộ tham chiếu.');
    slot={groupId,groupRevision,variantId};
    lockedReference=variant.reference;
    $('group-context').textContent=`${group.label} · Phiên bản ${groupRevision} · ${variant.label} · ${variant.stateLabel}`;
    $('group-back').href=`#groups/${groupId}/${groupRevision}`;
    $('group-context').hidden=$('group-back').hidden=false;
    $('reference').disabled=true;
  }
  function imageUrl(blob) {
    if(!urls.has(blob))urls.set(blob,URL.createObjectURL(blob));
    return urls.get(blob);
  }
  function clearImages() {
    repair.attachCanvas(null);
    $('images').replaceChildren();
    for(const url of urls.values())URL.revokeObjectURL(url);
    urls.clear();
  }
  function setRunning(running) {
    $('run').disabled=running;
    $('progress').hidden=!running;
    $('cancel').hidden=!running;
    if(running)$('progress').value=0;
  }
  function stopWorker() {
    worker?.terminate();
    worker=null;
    runToken=null;
    setRunning(false);
  }
  function addImage(figure,blob,alt,fit=100,size=null,union=false) {
    const stage=element('div',null,'comparison-image-stage');
    if(blob) {
      const image=element('img');
      image.src=imageUrl(blob);
      image.alt=alt;
      image.style.setProperty('--comparison-fit',fit+'%');
      if(size) {
        image.width=size.width;
        image.height=size.height;
        image.style.setProperty('--native-image-width',size.width+'px');
      }
      if(union) {
        const canvas=element('div',null,'repair-canvas');
        const markers=element('div',null,'repair-markers');
        markers.setAttribute('aria-hidden','true');
        canvas.style.setProperty('--native-image-width',size.width+'px');
        canvas.append(image,markers);
        stage.append(canvas);
        repair.attachCanvas(canvas);
      } else stage.append(image);
    } else stage.append(element('p','Chưa có ảnh để hiển thị.','comparison-empty'));
    figure.append(stage);
  }
  function sourceFigure(source,role) {
    const figure=element('figure');
    const caption=element('figcaption');
    const title=element('strong',role);
    caption.append(title);
    if(source.record) {
      const link=element('a',sourceName(source.record));
      link.href='#'+encodeURIComponent(source.ref.captureId);
      caption.append(link,element('span',[dimensions(source.record),time(source.record.createdAt),
        source.record.screenshot?.partial?'Chụp một phần':null,
        readinessLabels[source.record.readiness?.status]||'Chưa ghi trạng thái'].filter(Boolean).join(' · ')));
      const viewport=source.record.viewport;
      const shot=source.record.screenshot;
      const zoom=source.record.environment?.zoomFactor;
      if(shot?.cropBitmapWidth&&shot.cropBitmapHeight)caption.append(element('span',
        `Crop ${shot.cropBitmapWidth} × ${shot.cropBitmapHeight} px · DPR ${viewport?.dpr??'chưa rõ'} · Zoom ${zoom?numberFormat.format(zoom*100)+'%':'chưa rõ'}`));
      if(source.record.url)caption.append(element('span',source.record.url));
      caption.append(element('small',source.ref.captureId));
    }
    figure.append(caption);
    const widest=Math.max(prepared.reference.size?.width||0,prepared.candidate.size?.width||0);
    addImage(figure,source.png,role,widest&&source.size?source.size.width/widest*100:100,source.size);
    return figure;
  }
  function resultFigure() {
    const figure=element('figure');
    const alt=displayMode==='diff'?'Vùng điểm ảnh sai khác':'Hai ảnh chồng nhau với tỷ lệ 50/50';
    const caption=element('figcaption',alt);
    caption.append(element('span',analysis.metrics.width+' × '+analysis.metrics.height+' px'));
    figure.append(caption);
    addImage(figure,analysis[displayMode],alt,100,analysis.metrics,true);
    return figure;
  }
  function renderImages() {
    repair.attachCanvas(null);
    $('images').classList.toggle('comparison-native',$('zoom').value==='native');
    $('images').classList.toggle('comparison-half',$('zoom').value==='half');
    $('images').classList.toggle('comparison-double',$('zoom').value==='double');
    $('images').classList.toggle('comparison-side',displayMode==='side');
    if(displayMode==='side')$('images').replaceChildren(
      sourceFigure(prepared.reference,'Ảnh gốc'),sourceFigure(prepared.candidate,'Ảnh bản dựng'));
    else $('images').replaceChildren(resultFigure());
    $('legend').hidden=displayMode!=='diff';
    for(const button of buttons) {
      const mode=button.dataset.compareMode;
      button.setAttribute('aria-pressed',String(mode===displayMode));
      button.disabled=mode!=='side'&&!analysis;
    }
  }
  function renderMetrics() {
    const metrics=analysis?.metrics;
    $('metrics').hidden=!metrics;
    $('metrics').replaceChildren();
    if(!metrics)return;
    const observations=[
      ['Pixel sai khác',numberFormat.format(metrics.changedPx)+' / '+numberFormat.format(metrics.unionPx)],
      ['Tỷ lệ sai khác',numberFormat.format(metrics.ratio*100)+'%'],
      ['Sai số RGB trung bình',numberFormat.format(metrics.mae)+' / 255']
    ];
    for(const [label,value] of observations) {
      const stat=element('div');
      stat.append(element('dt',label),element('dd',value));
      $('metrics').append(stat);
    }
  }
  function renderPrepared() {
    $('results').hidden=false;
    $('status').textContent=statusLabels[prepared.status];
    $('status').dataset.status=prepared.status;
    const reasons=prepared.reasons.map(reason=>element('li',labels[reason]||reason));
    if(prepared.status==='reference-only'&&prepared.reasons.includes('readiness-not-stable')&&
      [prepared.reference,prepared.candidate].some(source=>source.record?.readiness?.observations?.dynamicContentDetected===true)) {
      const next=element('li','Hãy chụp riêng vùng tĩnh để tính sai khác. Với Canvas hoặc nội dung chuyển động, dùng ');
      const link=element('a','Phân tích đã lưu');
      link.href='#analysis';
      next.append(link,' để quan sát và đối chiếu hai mốc cùng trạng thái.');
      reasons.push(next);
    }
    $('reasons').replaceChildren(...reasons);
    $('run').hidden=!prepared.comparison||prepared.status!=='comparable';
    $('save').disabled=prepared.status==='invalid';
    repair.setPair(prepared,Boolean(analysis),reviewId);
    renderMetrics();
    renderImages();
  }
  async function refreshDraft() {
    const revision=++generation;
    clearImages();
    prepared=null;
    analysis=null;
    displayMode='side';
    $('save').disabled=true;
    $('results').hidden=true;
    const reference=lockedReference?.captureId||$('reference').value,candidate=$('candidate').value;
    if(!reference||!candidate) {
      setMessage('Chọn bản gốc và bản dựng để kiểm tra điều kiện chụp.');
      return;
    }
    if(reference===candidate) {
      setMessage('Chọn hai bản chụp khác nhau.','error');
      return;
    }
    setMessage('Đang kiểm tra hai ảnh chụp…','working');
    try {
      const result=await prepareComparison(reference,candidate,$('confirm').checked,{reference:lockedReference});
      if(lifetime.signal.aborted||revision!==generation)return;
      prepared={...result,...comparisonPreflight(result.reference,result.candidate,$('confirm').checked)};
      setMessage('');
      renderPrepared();
    } catch(error) {
      if(!lifetime.signal.aborted&&revision===generation)setMessage(error.message,'error');
    }
  }
  $('form').addEventListener('submit',async event=>{
    event.preventDefault();
    if(!prepared||$('save').disabled)return;
    const source=prepared;
    $('save').disabled=$('reference').disabled=$('candidate').disabled=$('confirm').disabled=true;
    setMessage('Đang lưu cặp so sánh…','working');
    try {
      const pair=await saveComparison(source.reference.ref,source.candidate.ref,$('confirm').checked,slot||undefined);
      if(!lifetime.signal.aborted)location.hash='#compare/pair/'+pair.id;
    } catch(error) {
      if(!lifetime.signal.aborted) {
        setMessage(error.message,'error');
        $('save').disabled=false;
      }
    } finally {
      if(!lifetime.signal.aborted) {
        $('reference').disabled=Boolean(lockedReference);
        $('candidate').disabled=$('confirm').disabled=false;
      }
    }
  },events);
  for(const side of ['reference','candidate'])$(side).addEventListener('change',()=>{
    $('confirm').checked=false;
    void refreshDraft();
  },events);
  $('confirm').addEventListener('change',()=>{
    if(!prepared)return;
    Object.assign(prepared,comparisonPreflight(prepared.reference,prepared.candidate,$('confirm').checked));
    renderPrepared();
  },events);
  $('history').addEventListener('change',()=>{
    if($('history').value)location.hash='#compare/pair/'+$('history').value;
  },events);
  for(const button of buttons)button.addEventListener('click',()=>{
    displayMode=button.dataset.compareMode;
    if(prepared)renderImages();
  },events);
  $('zoom').addEventListener('change',()=>{if(prepared)renderImages();},events);
  $('run').addEventListener('click',async()=>{
    if(runToken||!prepared?.comparison||prepared.status!=='comparable')return;
    const token=Symbol();
    runToken=token;
    clearImages();
    analysis=null;
    displayMode='side';
    renderPrepared();
    setMessage('');
    setRunning(true);
    try {
      const checked=await loadComparison(prepared.comparison.id);
      if(runToken!==token)return;
      clearImages();
      prepared=checked;
      renderPrepared();
      if(prepared.status!=='comparable'){stopWorker();return;}
      worker=new Worker(new URL('./comparison-pixels-worker.js',import.meta.url),{type:'module'});
      const task=worker;
      task.onmessage=({data})=>{
        if(lifetime.signal.aborted||worker!==task)return;
        if(data.progress!==undefined){$('progress').value=data.progress;return;}
        stopWorker();
        if(data.error){setMessage(data.error,'error');return;}
        analysis=data.result;
        displayMode='diff';
        renderPrepared();
      };
      task.onerror=()=>{
        if(worker!==task)return;
        stopWorker();
        setMessage('Không thể tính ảnh sai khác. Hãy thử lại.','error');
      };
      task.postMessage({reference:prepared.reference.png,candidate:prepared.candidate.png});
    } catch(error) {
      if(runToken!==token)return;
      stopWorker();
      setMessage(error.message||'Không thể bắt đầu tính ảnh sai khác.','error');
    }
  },events);
  $('cancel').addEventListener('click',()=>{
    stopWorker();
    setMessage('Đã dừng tính ảnh. Cặp so sánh đã được lưu.');
    $('run').focus();
  },events);

  void (async ()=>{
    const saved=pairId?await loadComparison(pairId):null;
    if(lifetime.signal.aborted)return;
    if(route==='group') {
      const groupRevision=Number(second);
      if(!isGroupId(first)||!isGroupRevision(groupRevision)||String(groupRevision)!==second||!isGroupId(third))
        throw new Error('Đường dẫn mục bộ tham chiếu không hợp lệ.');
      await setGroupContext({groupId:first,groupRevision,variantId:third});
    } else if(saved?.comparison.groupId) await setGroupContext(saved.comparison);
    if(lifetime.signal.aborted)return;
    const [captures,pairs]=await Promise.all([listComparisonCaptures(),listComparisons(slot||undefined)]);
    if(lifetime.signal.aborted)return;
    const names=new Map(captures.map(record=>[record.id,sourceName(record)]));
    repair.setEarlierPairs(slot?pairs:pairs.filter(pair=>pair.groupId===null),names);
    for(const pair of pairs) {
      const title=(names.get(pair.reference.captureId)||pair.reference.captureId)+' ↔ '+
        (names.get(pair.candidate.captureId)||pair.candidate.captureId)+' · '+time(pair.createdAt);
      $('history').append(new Option(title,pair.id));
    }
    $('history').disabled=pairs.length===0;
    if(saved) {
      $('history').value=pairId;
      $('new').href=slot?`#compare/group/${slot.groupId}/${slot.groupRevision}/${slot.variantId}`:
        '#compare/from/'+encodeURIComponent(saved.comparison.reference.captureId);
      prepared=saved;
      setMessage('');
      renderPrepared();
      return;
    }
    for(const capture of captures) {
      const text=sourceName(capture)+' · '+dimensions(capture)+' · '+time(capture.createdAt);
      $('reference').append(new Option(text,capture.id));
    }
    const candidates=[...captures].sort((a,b)=>Number(isLoopbackCapture(b.url))-Number(isLoopbackCapture(a.url)));
    for(const capture of candidates) {
      if(capture.id===lockedReference?.captureId)continue;
      const host=isLoopbackCapture(capture.url)?new URL(capture.url).host:null;
      const text=sourceName(capture)+' · '+(host?host+' · ':'')+dimensions(capture)+' · '+time(capture.createdAt);
      $('candidate').append(new Option(text,capture.id));
    }
    if(lockedReference&&!names.has(lockedReference.captureId))
      $('reference').append(new Option('Ảnh nguồn không còn trong kho',lockedReference.captureId));
    if(lockedReference||from)$('reference').value=lockedReference?.captureId||from;
    if(captures.length<2) {
      setMessage('Cần hai bản chụp. Hãy mở trang gốc và chạy bản dựng trên localhost để chụp tiếp.');
    } else await refreshDraft();
  })().catch(error=>{
    if(!lifetime.signal.aborted)setMessage(error.message,'error');
  });

  return ()=>{
    lifetime.abort();
    stopWorker();
    clearImages();
    $('metrics').replaceChildren();
  };
}
