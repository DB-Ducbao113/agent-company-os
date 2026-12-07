import {CHECKLIST,CHECK_STATES,ISSUE_CATEGORIES,ISSUE_SEVERITIES,ISSUE_STATUSES,mappedReviewRect,
  newReviewDraft,REVIEW_CONFIRMATIONS,reviewApprovalBlocker,reviewBounds,validateIssue,validateReviewRect} from './review-record.js';
import {listReviews,loadReview,saveReview} from './review-repository.js';

const fields=['category','severity','issue-status','description','expected','observed','issue-notes'];
const coordinates=['x','y','width','height'];
const asDraft=({issues,checklist,notes})=>structuredClone({issues,checklist,notes});
const dateLabel=new Intl.DateTimeFormat('vi-VN',{dateStyle:'short',timeStyle:'medium'});
const reviewStatuses={draft:'Chưa duyệt','needs-changes':'Cần sửa',accepted:'Đã duyệt'};
const reportLabel=row=>reviewStatuses[row.status]+' · '+dateLabel.format(new Date(row.createdAt))+' · '+row.id.slice(0,8);

function node(tag,text) {
  const element=document.createElement(tag);
  if(text)element.textContent=text;
  return element;
}

function setOptions(select,options) {
  select.replaceChildren(...Object.entries(options).map(([value,label])=>new Option(label,value)));
}

export function mountRepair(root,signal,showDiff) {
  const $=name=>root.querySelector('#repair-'+name);
  const events={signal};
  const confirmations=REVIEW_CONFIRMATIONS.map(name=>$('approval').elements.namedItem(name));
  let pairId=null;
  let pairStatus=null;
  let earlierPairs=[];
  let captureNames=new Map();
  let copyRequest=0;
  let bounds=null;
  let canDraw=false;
  let report=null;
  let draft=newReviewDraft();
  let clean=JSON.stringify(draft);
  let loading=false;
  let saving=false;
  let exportedBy=null;
  let editorTouched=false;
  let editingId=null;
  let notice='';
  let failed=false;
  let approvalError='';
  let canvas=null;
  let canvasEvents=null;
  let drawing=false;
  let drag=null;
  let revision=0;

  setOptions($('category'),ISSUE_CATEGORIES);
  setOptions($('severity'),ISSUE_SEVERITIES);
  setOptions($('issue-status'),ISSUE_STATUSES);

  function changed() {
    return editorTouched||JSON.stringify(draft)!==clean;
  }
  function refreshApproval(busy,dirty) {
    const approved=report?.status==='accepted'&&!dirty;
    let status;
    if(pairStatus==='invalid')status=approved?'Đã duyệt trước đây. Hiện không xác minh được ảnh nguồn.':
      'Hiện không xác minh được ảnh nguồn.';
    else if(pairStatus==='reference-only')status='Cặp chỉ tham khảo. Cần cặp đủ điều kiện để duyệt.';
    else if(approved)status='Đã duyệt trong phạm vi cặp này · '+dateLabel.format(new Date(report.acceptance.acceptedAt));
    else if(!report||dirty)status='Lưu báo cáo và checklist để duyệt phiên bản này.';
    else status=reviewApprovalBlocker(report);
    const label=status||approvalError||'Checklist đã hoàn tất. Xác nhận phạm vi trước khi duyệt.';
    if($('approval-state').textContent!==label)$('approval-state').textContent=label;
    $('approval-state').dataset.error=String(!status&&Boolean(approvalError));
    const canConfirm=!status;
    if(!canConfirm)for(const field of confirmations)field.checked=false;
    $('confirmations').hidden=approved||pairStatus!=='comparable';
    $('confirmations').disabled=busy||!canConfirm;
    $('accept').hidden=$('confirmations').hidden;
    $('accept').disabled=busy||!canConfirm||!confirmations.every(field=>field.checked);
  }
  function refresh() {
    const busy=loading||saving||Boolean(exportedBy);
    const dirty=changed();
    const visible=!root.hidden;
    const canEdit=visible&&pairStatus!=='invalid';
    root.querySelector('.repair-body').inert=busy||!canEdit;
    root.querySelector('.repair-body').hidden=pairStatus==='invalid';
    $('approval').hidden=!visible;
    $('history').disabled=busy||(dirty&&canEdit);
    $('save').disabled=busy||!canEdit||editorTouched||(Boolean(report)&&!dirty);
    $('export').disabled=busy||!canEdit||!report||dirty;
    $('cancel-export').hidden=!exportedBy;
    $('reset').hidden=!dirty||busy;
    $('copy').hidden=Boolean(report)||dirty||$('prior-pair').options.length<=1;
    $('cancel-edit').hidden=!editorTouched&&!editingId;
    $('region').hidden=!bounds;
    $('draw').disabled=busy||!bounds||!canDraw;
    $('draw').title=canDraw?'':'Tính sai khác để khoanh trên ảnh.';
    $('draw').setAttribute('aria-pressed',String(drawing));
    $('draw').textContent=drawing?'Dừng khoanh vùng':'Khoanh vùng';
    $('state').dataset.error=String(failed);
    $('state').textContent=notice||(dirty?'Có chỉnh sửa chưa lưu.':report?'Đã lưu · '+dateLabel.format(new Date(report.createdAt)):
      canDraw||!bounds?'':'Tính sai khác để khoanh trực tiếp trên ảnh.');
    const values=coordinates.map(field=>$(field).value);
    $('clear-rect').hidden=values.every(value=>value==='');
    $('rect-label').textContent=values.every(value=>value!=='')?values[2]+' × '+values[3]+' CSS px':'';
    refreshApproval(busy,dirty);
  }
  function message(text,error=false) {
    notice=text;
    failed=error;
    refresh();
  }
  function enteredRect() {
    const values=coordinates.map(field=>$(field).value);
    if(values.every(value=>value===''))return null;
    if(values.some(value=>value===''))throw new Error('Điền đủ bốn tọa độ của vùng đánh dấu.');
    const [x,y,width,height]=values.map(Number);
    const rect={x,y,width,height,coordinateSpace:'comparison-css'};
    validateReviewRect(rect,bounds);
    return rect;
  }
  function fillRect(rect) {
    for(const field of coordinates)$(field).value=rect?.[field]??'';
  }
  function paint() {
    if(!canvas||!bounds)return;
    const markers=canvas.querySelector('.repair-markers');
    canvas.classList.toggle('repair-drawing',drawing);
    const selected=draft.issues.flatMap((issue,index)=>issue.rect&&issue.id!==editingId
      ?[{rect:issue.rect,label:String(index+1)}]:[]);
    let current=drag?.rect;
    if(!current) {
      try {current=enteredRect();} catch { /* The editor shows validation on submit. */ }
    }
    if(current&&current.width>0&&current.height>0)selected.push({rect:current,label:''});
    markers.replaceChildren(...selected.map(({rect,label})=>{
      const box=node('span');
      box.className=label?'repair-marker':'repair-marker repair-marker-active';
      if(label)box.append(node('span',label));
      box.style.left=(rect.x/bounds.width*100)+'%';
      box.style.top=(rect.y/bounds.height*100)+'%';
      box.style.width=(rect.width/bounds.width*100)+'%';
      box.style.height=(rect.height/bounds.height*100)+'%';
      return box;
    }));
  }
  function setDrawing(active) {
    drawing=active;
    drag=null;
    paint();
    refresh();
  }
  function resetEditor(issue=null) {
    editingId=issue?.id??null;
    const defaults=[issue?.category||'layout',issue?.severity||'major',issue?.status||'open',
      issue?.description||'',issue?.expected||'',issue?.observed||'',issue?.notes||''];
    fields.forEach((key,index)=>{$(key).value=defaults[index];});
    fillRect(issue?.rect);
    editorTouched=false;
    $('editor-title').textContent=issue?'Sửa ghi chú sai khác':'Thêm sai khác';
    $('add').textContent=issue?'Cập nhật mục':'Thêm vào báo cáo';
    setDrawing(false);
  }
  function renderIssues() {
    $('issues').replaceChildren(...draft.issues.map((issue,index)=>{
      const item=node('li');
      const title=node('strong',(index+1)+'. '+issue.description);
      const detail=node('small',[ISSUE_CATEGORIES[issue.category],ISSUE_SEVERITIES[issue.severity],
        ISSUE_STATUSES[issue.status]].join(' · '));
      const actions=node('div');
      actions.className='comparison-actions';
      for(const [name,op] of [['Sửa mục','edit'],['Bỏ mục','remove']]) {
        const button=node('button',name);
        button.type='button';
        button.dataset.issueOp=op;
        button.dataset.issueId=issue.id;
        button.className='button secondary';
        button.setAttribute('aria-label',name+' '+(index+1));
        actions.append(button);
      }
      item.append(title,detail,actions);
      return item;
    }));
    $('empty').hidden=draft.issues.length>0;
    paint();
  }
  function renderDraft() {
    $('notes').value=draft.notes;
    $('checklist').replaceChildren(...draft.checklist.map(item=>{
      const row=node('div');
      row.className='repair-check-row';
      const state=node('label',CHECKLIST[item.id]);
      state.className='repair-field';
      const select=node('select');
      setOptions(select,CHECK_STATES);
      select.value=item.state;
      select.dataset.checkId=item.id;
      select.dataset.checkField='state';
      state.append(select);
      const notes=node('label','Lý do hoặc ghi chú');
      notes.className='repair-field';
      const input=node('input');
      input.maxLength=4000;
      input.value=item.notes;
      input.dataset.checkId=item.id;
      input.dataset.checkField='notes';
      input.setAttribute('aria-label','Ghi chú checklist '+CHECKLIST[item.id]);
      notes.append(input);
      row.append(state,notes);
      return row;
    }));
    resetEditor();
    renderIssues();
    refresh();
  }
  function useReport(saved) {
    report=saved;
    approvalError='';
    $('approval').reset();
    draft=report?asDraft(report):newReviewDraft();
    clean=JSON.stringify(draft);
    renderDraft();
  }
  async function showReports(preferred=null) {
    const current=++revision;
    const comparisonId=pairId;
    loading=true;
    message('Đang đọc các phiên bản báo cáo…');
    try {
      const rows=await listReviews(comparisonId);
      if(signal.aborted||current!==revision)return;
      const active=rows.find(row=>row.id===preferred)?.id||rows[0]?.id;
      $('history').replaceChildren(...(rows.length?rows.map(row=>new Option(
        reportLabel(row),row.id)):[new Option('Báo cáo mới','')]));
      $('history').value=active||'';
      const saved=active?await loadReview(active):null;
      if(signal.aborted||current!==revision)return;
      if(saved&&saved.comparisonId!==comparisonId)throw new Error('Báo cáo thuộc cặp ảnh khác.');
      useReport(saved);
      message(preferred&&preferred!==active?'Không tìm thấy báo cáo được mở trong cặp ảnh này.':'',Boolean(preferred&&preferred!==active));
    } catch(error) {
      if(!signal.aborted&&current===revision){useReport(null);message(error.message,true);}
    } finally {
      if(!signal.aborted&&current===revision){loading=false;refresh();}
    }
  }
  function setPair(pair,analysisReady,preferredReport=null) {
    const id=pair?.comparison?.id;
    root.hidden=!id;
    pairStatus=id?pair.status:null;
    bounds=id?reviewBounds(pair):null;
    canDraw=Boolean(bounds&&analysisReady);
    if(!canDraw)setDrawing(false);
    if(!root.hidden&&pairId!==id) {
      pairId=id;
      const {reference,candidate}=pair.comparison;
      const options=earlierPairs.filter(row=>row.createdAt<=pair.comparison.createdAt&&
        row.candidate.captureId!==candidate.captureId&&row.reference.captureId===reference.captureId&&
        row.reference.contentHash===reference.contentHash).map(row=>new Option(
        (captureNames.get(row.candidate.captureId)||row.candidate.captureId)+' · '+dateLabel.format(new Date(row.createdAt)),row.id));
      $('prior-pair').replaceChildren(new Option('Chọn cặp trước',''),...options);
      $('prior-report').replaceChildren(new Option('Chọn phiên bản',''));
      $('prior-report').disabled=$('copy-issues').disabled=true;
      $('copy').open=false;
      useReport(null);
      void showReports(preferredReport);
    }
    refresh();
  }
  function setEarlierPairs(pairs,names) {
    earlierPairs=pairs;
    captureNames=names;
  }
  function attachCanvas(next) {
    canvasEvents?.abort();
    drag=null;
    canvas=next;
    if(!canvas)return;
    canvasEvents=new AbortController();
    const options={signal:canvasEvents.signal};
    const position=event=>({x:event.clientX,y:event.clientY});
    const imageRect=()=>canvas.querySelector('img').getBoundingClientRect();
    const rectangle=event=>mappedReviewRect(drag.start,position(event),imageRect(),bounds,drag.image);
    canvas.addEventListener('pointerdown',event=>{
      if(!drawing||event.button!==0||!event.isPrimary)return;
      const image=imageRect();
      if(!image.width||!image.height)return;
      drag={pointerId:event.pointerId,start:position(event),image};
      canvas.setPointerCapture(event.pointerId);
      event.preventDefault();
    },options);
    canvas.addEventListener('pointermove',event=>{
      if(drag?.pointerId!==event.pointerId)return;
      drag.rect=rectangle(event);
      paint();
    },options);
    canvas.addEventListener('pointerup',event=>{
      if(drag?.pointerId!==event.pointerId)return;
      const rect=rectangle(event);
      try {
        validateReviewRect(rect,bounds);
        fillRect(rect);
        editorTouched=true;
        message('Đã đánh dấu vùng. Điền ghi chú và thêm vào báo cáo.');
        $('description').focus({preventScroll:true});
      } catch(error){message(error.message,true);}
      setDrawing(false);
    },options);
    canvas.addEventListener('lostpointercapture',()=>{
      drag=null;
      paint();
    },options);
    paint();
  }
  $('draw').addEventListener('click',()=>{
    if(drawing){setDrawing(false);return;}
    setDrawing(true);
    message('Kéo trên ảnh sai khác để chọn một vùng.');
    showDiff()?.scrollIntoView({block:'nearest'});
  },events);
  window.addEventListener('keydown',event=>{
    if(event.key==='Escape'&&drawing)setDrawing(false);
  },events);
  $('clear-rect').addEventListener('click',()=>{
    fillRect(null);
    editorTouched=true;
    paint();
    message('');
  },events);
  $('issue').addEventListener('input',()=>{
    editorTouched=true;
    message('');
    paint();
  },events);
  $('cancel-edit').addEventListener('click',()=>{resetEditor();message('');},events);
  $('issue').addEventListener('submit',event=>{
    event.preventDefault();
    try {
      const issue={id:editingId||crypto.randomUUID(),category:$('category').value,severity:$('severity').value,
        status:$('issue-status').value,description:$('description').value,expected:$('expected').value,
        observed:$('observed').value,notes:$('issue-notes').value,rect:enteredRect()};
      validateIssue(issue,bounds);
      const index=draft.issues.findIndex(item=>item.id===issue.id);
      if(index>=0)draft.issues[index]=issue;
      else {
        if(draft.issues.length>=100)throw new Error('Một báo cáo chứa tối đa 100 ghi chú.');
        draft.issues.push(issue);
      }
      resetEditor();
      renderIssues();
      message('');
    } catch(error){message(error.message,true);}
  },events);
  $('issues').addEventListener('click',event=>{
    const button=event.target.closest('button[data-issue-op]');
    if(!button)return;
    if(editorTouched){message('Thêm hoặc hủy mục đang sửa trước.');return;}
    const issue=draft.issues.find(item=>item.id===button.dataset.issueId);
    if(button.dataset.issueOp==='edit'){
      resetEditor(issue);
      $('description').focus();
    } else {
      draft.issues=draft.issues.filter(item=>item!==issue);
      if(editingId===issue.id)resetEditor();
      renderIssues();
    }
    message('');
  },events);
  $('notes').addEventListener('input',()=>{draft.notes=$('notes').value;message('');},events);
  $('checklist').addEventListener('input',event=>{
    const {checkId,checkField}=event.target.dataset;
    const item=draft.checklist.find(entry=>entry.id===checkId);
    if(item){item[checkField]=event.target.value;message('');}
  },events);
  $('reset').addEventListener('click',()=>{useReport(report);message('Đã bỏ chỉnh sửa chưa lưu.');},events);
  $('history').addEventListener('change',()=>{void showReports($('history').value);},events);
  $('prior-pair').addEventListener('change',async()=>{
    const selected=$('prior-pair').value;
    const current=++copyRequest;
    const versions=$('prior-report');
    versions.disabled=$('copy-issues').disabled=true;
    versions.replaceChildren(new Option('Chọn phiên bản',''));
    if(!selected)return;
    try {
      const rows=(await listReviews(selected)).filter(row=>row.issues.length>0);
      if(signal.aborted||current!==copyRequest)return;
      versions.replaceChildren(new Option(rows.length?'Chọn phiên bản':'Cặp trước chưa có sai khác',''),
        ...rows.map(row=>new Option(reportLabel(row),row.id)));
      versions.disabled=!rows.length;
    } catch(error){if(!signal.aborted&&current===copyRequest)message(error.message,true);}
  },events);
  $('prior-report').addEventListener('change',()=>{$('copy-issues').disabled=!$('prior-report').value;},events);
  $('copy-issues').addEventListener('click',async()=>{
    if($('copy-issues').disabled||$('copy').hidden)return;
    const id=$('prior-report').value;
    const sourcePairId=$('prior-pair').value;
    saving=true;
    message('Đang đọc sai khác từ vòng trước…');
    try {
      const previous=await loadReview(id);
      if(signal.aborted)return;
      if(previous.comparisonId!==sourcePairId)throw new Error('Phiên bản đã chọn thuộc cặp ảnh khác.');
      draft.issues=previous.issues.map(issue=>({...issue,status:'open',rect:null}));
      $('copy').open=false;
      renderIssues();
      message('Đã sao chép. Hãy kiểm từng sai khác trên ảnh của vòng này.');
    } catch(error){if(!signal.aborted)message(error.message,true);}
    finally {if(!signal.aborted){saving=false;refresh();}}
  },events);
  $('save').addEventListener('click',async()=>{
    if($('save').disabled)return;
    saving=true;
    message('Đang lưu báo cáo…');
    try {
      const saved=await saveReview(pairId,draft,report?.id);
      if(signal.aborted)return;
      useReport(saved);
      await showReports(saved.id);
    } catch(error){if(!signal.aborted)message(error.message,true);}
    finally {if(!signal.aborted){saving=false;refresh();}}
  },events);
  $('approval').addEventListener('change',()=>{approvalError='';refresh();},events);
  $('approval').addEventListener('submit',async event=>{
    event.preventDefault();
    if($('accept').disabled)return;
    const checklistConfirmation=Object.fromEntries(confirmations.map(field=>[field.name,field.checked]));
    approvalError='';
    saving=true;
    message('');
    $('approval-state').textContent='Đang kiểm lại ảnh nguồn và báo cáo…';
    try {
      const result=await chrome.runtime.sendMessage({type:'ACCEPT_REVIEW',reportId:report.id,
        expectedContentHash:report.contentHash,checklistConfirmation});
      if(signal.aborted)return;
      if(!result?.ok)throw new Error(result?.error||'Không lưu được xác nhận. Hãy thử lại.');
      await showReports(result.report.id);
      if(!signal.aborted&&report?.id===result.report.id)$('approval-title').focus();
    } catch(error){if(!signal.aborted)approvalError=error.message;}
    finally {if(!signal.aborted){saving=false;refresh();}}
  },events);
  function endExport() {
    exportedBy?.terminate();
    exportedBy=null;
  }
  $('export').addEventListener('click',()=>{
    if($('export').disabled)return;
    try {
      const worker=new Worker(new URL('./repair-pack-worker.js',import.meta.url),{type:'module'});
      exportedBy=worker;
      message('Đang xác minh ảnh và tạo ZIP…');
      worker.onmessage=({data})=>{
        if(signal.aborted||exportedBy!==worker)return;
        endExport();
        if(data.error){message(data.error,true);return;}
        const url=URL.createObjectURL(data.pack.blob);
        const link=node('a');
        link.href=url;
        link.download=data.pack.name;
        root.append(link);
        link.click();
        link.remove();
        setTimeout(()=>URL.revokeObjectURL(url),30000);
        message('Đã tạo ZIP từ phiên bản báo cáo đang mở.');
      };
      worker.onerror=()=>{
        if(exportedBy!==worker)return;
        endExport();
        message('Không tạo được gói sửa. Hãy thử lại.',true);
      };
      worker.postMessage({reviewId:report.id});
    } catch(error){endExport();message(error.message,true);}
  },events);
  $('cancel-export').addEventListener('click',()=>{endExport();message('Đã dừng xuất ZIP.');},events);
  signal.addEventListener('abort',()=>{
    endExport();
    canvasEvents?.abort();
    canvas=null;
    root.hidden=true;
  },{once:true});
  return {setPair,setEarlierPairs,attachCanvas};
}
