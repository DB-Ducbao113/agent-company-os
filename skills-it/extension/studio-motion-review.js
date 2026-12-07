import {requestAudit} from './audit-ui.js';
import {compareCheckpointPair,isLocalRebuild} from './audit/motion-review.js';
import {readResource} from './audit/resource-repository.js';
import {comparePngs} from './pixel-difference.js';
import {downloadMotionReviewPack} from './observation-export.js';

const labels = {
  IMAGE_MISSING:'Thiếu ảnh mốc.',
  GEOMETRY_MISMATCH:'Khung nhìn hoặc vùng cắt khác nhau.',
  PHASE_UNCONFIRMED:'Chưa xác minh cùng thời điểm chuyển động.',
  CHECKPOINT_PARTIAL:'Một mốc có giới hạn khi ghi.',
  ENVIRONMENT_MISMATCH:'Thiết lập hiển thị khác nhau.',
  ENVIRONMENT_UNCONFIRMED:'Thiếu số đo môi trường tại mốc.',
  draft:'Có thể duyệt cặp mốc',
  'needs-evidence':'Cần thêm bằng chứng',
  'accepted-scoped':'Đã duyệt trong phạm vi đã ghi'
};
const date = new Intl.DateTimeFormat('vi-VN',{dateStyle:'short',timeStyle:'short'});
const ref = record => ({id:record.id,contentHash:record.contentHash});

function make(tag, text) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  return node;
}

function field(text, control) {
  const label = make('label',text + ' ');
  label.append(control);
  return label;
}

function button(text) {
  const control = make('button',text);
  control.type = 'button';
  control.className = 'button secondary';
  return control;
}

async function showPairImage(mark, title) {
  const column = make('figure');
  const caption = make('figcaption',title + ' · ' + mark.label);
  column.append(caption);
  let png = null;
  if (mark.resourceId) {
    const image = await readResource(mark.resourceId);
    if (!image) throw new Error('Thiếu ảnh của mốc.');
    png = image.blob;
    column.append(localImage(image.blob,title + ' tại mốc ' + mark.label));
  }
  return {column,png};
}

function localImage(blob, label) {
  const imageElement = make('img');
  imageElement.alt = label;
  const url = URL.createObjectURL(blob);
  imageElement.addEventListener('load',()=>URL.revokeObjectURL(url),{once:true});
  imageElement.addEventListener('error',()=>URL.revokeObjectURL(url),{once:true});
  imageElement.src = url;
  return imageElement;
}

export function motionReviewPanel(reference) {
  const panel = make('details');
  panel.className = 'motion-review-panel';
  panel.append(make('summary','Đối chiếu với phiên khác'));
  const status = make('p');
  status.setAttribute('role','status');
  const form = make('div');
  form.className = 'motion-review-form analysis-filters';
  const history = make('div');
  history.className = 'analysis-actions';
  const pairImages = make('div');
  pairImages.className = 'motion-review-images';
  const decisions = make('div');
  const phaseHelp = make('p','Trong Ghi chú, ghi thao tác đã làm và trạng thái nhìn thấy để người xem có thể lặp lại mốc.');
  phaseHelp.hidden = true;
  panel.append(status,phaseHelp,form,pairImages,decisions,history);
  let candidate;
  let revisionBase = null;

  function run(control, handler) {
    return async () => {
      if (control) control.disabled = true;
      try { await handler(); }
      catch (error) { status.textContent = error.message; }
      finally { if (control) control.disabled = false; }
    };
  }

  const sessionSelect = make('select');
  const referenceSelect = make('select');
  const candidateSelect = make('select');
  const reviewed = make('input');
  reviewed.maxLength = 240;
  const notes = make('input');
  notes.maxLength = 240;
  const blocking = make('input');
  blocking.type = 'checkbox';
  const preview = button('Xem cặp mốc');
  const save = button('Lưu đánh giá');
  const revisionNotice = make('p');
  revisionNotice.hidden = true;
  const marks = (control,record) => control.replaceChildren(...record.checkpoints.map(mark=>new Option(mark.label,mark.id)));
  marks(referenceSelect,reference);
  form.append(field('Phiên đối chiếu',sessionSelect),field('Mốc tham chiếu',referenceSelect),
    field('Mốc đối chiếu',candidateSelect),field('Hành vi đã xem',reviewed),field('Ghi chú',notes),
    field('Còn lỗi quan trọng',blocking),preview,save);
  form.append(revisionNotice);
  form.hidden = true;

  const pairInput = () => ({referenceCheckpointId:referenceSelect.value,candidateCheckpointId:candidateSelect.value,
    notes:notes.value.trim()});

  async function renderAssessment(record) {
    decisions.replaceChildren(make('p',labels[record.decision]),make('p',record.scope.reviewedBehavior));
    for (const pair of record.checkpointPairs) {
      if (pair.reasonCodes.length) decisions.append(make('p',pair.reasonCodes.map(code=>labels[code] ?? code).join(' ')));
    }
    const exportPack = button('Tải ZIP đánh giá');
    exportPack.addEventListener('click',run(exportPack,async () => {
      async function source(sessionRef) {
        const {record:session} = await requestAudit('GET_OBSERVATION_SESSION',{jobId:sessionRef.id});
        const {record:analysis} = await requestAudit('GET_AUDIT_RECORD',{kind:'analysis',id:session.analysisRef.id});
        return {session,analysis};
      }
      const parent = record.acceptance
        ? requestAudit('GET_MOTION_ASSESSMENT',{id:record.acceptance.sourceAssessmentRef.id}).then(result=>result.record)
        : null;
      const [referenceSource,candidateSource,sourceAssessment] = await Promise.all([
        source(record.referenceSessionRef),source(record.candidateSessionRef),parent
      ]);
      await downloadMotionReviewPack(record,{reference:referenceSource,candidate:candidateSource,parent:sourceAssessment});
    }));
    decisions.append(exportPack);
    if (record.referenceSessionRef.id === reference.id) {
      const revise = button('Tạo bản sửa');
      revise.addEventListener('click',run(revise,async () => {
        const candidateId = record.candidateSessionRef.id;
        if (![...sessionSelect.options].some(option=>option.value===candidateId))
          sessionSelect.add(new Option(date.format(new Date(record.createdAt)) + ' · ' + candidateId.slice(0,8),candidateId));
        sessionSelect.value = candidateId;
        await choose();
        if (candidate?.id !== candidateId) return;
        const first = record.checkpointPairs[0];
        referenceSelect.value = first.referenceCheckpointId;
        candidateSelect.value = first.candidateCheckpointId;
        reviewed.value = record.scope.reviewedBehavior;
        notes.value = first.notes;
        blocking.checked = record.issues.some(issue=>issue.severity==='critical');
        revisionBase = record;
        revisionNotice.textContent = 'Đang sửa từ bản ' + record.id.slice(0,8) + '.';
        revisionNotice.hidden = false;
        form.hidden = false;
        reviewed.focus();
      }));
      decisions.append(revise);
    }
    if (record.decision !== 'draft' || record.issues.some(issue=>issue.severity==='critical')) return;
    const candidateSession = candidate?.id === record.candidateSessionRef.id ? candidate :
      (await requestAudit('GET_OBSERVATION_SESSION',{jobId:record.candidateSessionRef.id})).record;
    const [original,rebuild] = await Promise.all([reference,candidateSession].map(async session =>
      (await requestAudit('GET_AUDIT_RECORD',{kind:'analysis',id:session.analysisRef.id})).record));
    if (!isLocalRebuild(original,rebuild)) {
      decisions.append(make('p','Cần một phiên ghi từ tài liệu bản dựng riêng trên localhost để duyệt.'));
      return;
    }
    const local = make('input'), limits = make('input');
    local.type = limits.type = 'checkbox';
    const accept = button('Duyệt phạm vi này');
    accept.disabled = true;
    const sync = () => { accept.disabled = !local.checked || !limits.checked; };
    local.addEventListener('change',sync);
    limits.addEventListener('change',sync);
    accept.addEventListener('click',run(accept,async () => {
      const next = await requestAudit('ACCEPT_MOTION_ASSESSMENT',{
        assessmentRef:ref(record),localRunConfirmed:local.checked,limitationsAcknowledged:limits.checked
      });
      await renderAssessment((await requestAudit('GET_MOTION_ASSESSMENT',{id:next.id})).record);
      await reviewHistory();
    }));
    decisions.append(field('Đã chạy bản dựng ở localhost',local),
      field('Đã xem cặp mốc và các giới hạn',limits),accept);
  }

  async function reviewHistory() {
    const {items} = await requestAudit('LIST_MOTION_ASSESSMENTS',{sessionId:reference.id});
    history.replaceChildren(...items.map(row => {
      const open = button(date.format(new Date(row.createdAt)) + ' · ' + labels[row.decision]);
      open.addEventListener('click',run(open,async () => {
        await renderAssessment((await requestAudit('GET_MOTION_ASSESSMENT',{id:row.id})).record);
      }));
      return open;
    }));
  }
  const choose = async () => {
    const selected = sessionSelect.value;
    candidate = null;
    candidateSelect.replaceChildren();
    pairImages.replaceChildren();
    const {record} = await requestAudit('GET_OBSERVATION_SESSION',{jobId:selected});
    if (selected !== sessionSelect.value) return;
    candidate = record;
    marks(candidateSelect,record);
  };
  sessionSelect.addEventListener('change',run(null,choose));
  for (const control of [sessionSelect,referenceSelect,candidateSelect])
    control.addEventListener('change',() => { phaseHelp.hidden = true; });
  preview.addEventListener('click',run(preview,async () => {
    if (!candidate) throw new Error('Chọn phiên đối chiếu.');
    const input = pairInput();
    const {pair} = compareCheckpointPair(reference,candidate,input);
    const [left,right] = await Promise.all([
      showPairImage(reference.checkpoints.find(mark=>mark.id===input.referenceCheckpointId),'Tham chiếu'),
      showPairImage(candidate.checkpoints.find(mark=>mark.id===input.candidateCheckpointId),'Đối chiếu')
    ]);
    pairImages.replaceChildren(left.column,right.column);
    status.textContent = pair.reasonCodes.length ? pair.reasonCodes.map(code=>labels[code] ?? code).join(' ') : labels.draft;
    phaseHelp.hidden = !pair.reasonCodes.includes('PHASE_UNCONFIRMED');
    if (pair.status === 'reviewable') {
      const diagnostic = await comparePngs(left.png,right.png);
      const diff = make('figure');
      const metrics = diagnostic.metrics;
      diff.append(make('figcaption','Chẩn đoán pixel tại mốc · ' + metrics.changedPx + ' / ' + metrics.unionPx +
        ' pixel vượt ngưỡng hoặc nằm ngoài phần giao. MAE ' + metrics.mae.toFixed(2) + '.'),
        localImage(diagnostic.blob,'Ảnh chẩn đoán sai khác tại mốc'));
      pairImages.append(diff);
    }
  }));
  save.addEventListener('click',run(save,async () => {
    if (!candidate || !reviewed.value.trim()) throw new Error('Chọn cặp mốc và ghi hành vi đã xem.');
    const first = pairInput();
    const pairs = [first];
    if (revisionBase?.candidateSessionRef.id === candidate.id) {
      for (const old of revisionBase.checkpointPairs.slice(1)) {
        if (old.referenceCheckpointId !== first.referenceCheckpointId || old.candidateCheckpointId !== first.candidateCheckpointId)
          pairs.push({referenceCheckpointId:old.referenceCheckpointId,candidateCheckpointId:old.candidateCheckpointId,notes:old.notes});
      }
    }
    const issues = revisionBase?.issues.filter(issue=>issue.severity!=='critical') ?? [];
    if (blocking.checked) {
      const critical = revisionBase?.issues.filter(issue=>issue.severity==='critical') ?? [];
      issues.push(...(critical.length ? critical : [{severity:'critical',message:notes.value.trim() || 'Còn lỗi trong phạm vi đã xem.'}]));
    }
    const result = await requestAudit('SAVE_MOTION_ASSESSMENT',{
      referenceSessionRef:ref(reference),candidateSessionRef:ref(candidate),
      pairs,reviewedBehavior:reviewed.value.trim(),issues,
      ...(revisionBase ? {supersedesRef:ref(revisionBase)} : {})
    });
    revisionBase = null;
    revisionNotice.hidden = true;
    await renderAssessment((await requestAudit('GET_MOTION_ASSESSMENT',{id:result.id})).record);
    await reviewHistory();
  }));
  let loaded = false;
  panel.addEventListener('toggle',run(null,async () => {
    if (!panel.open || loaded) return;
    await reviewHistory();
    const {items} = await requestAudit('LIST_AUDIT_RECORDS',{kind:'analysis',limit:100});
    const pages = await Promise.all(items.map(item => requestAudit('LIST_OBSERVATION_SESSIONS',{analysisId:item.id})));
    const choices = pages.flatMap(page=>page.items).filter(item=>item.id!==reference.id);
    if (!choices.length || !reference.checkpoints.length) {
      status.textContent = 'Lưu hai phiên có mốc để đối chiếu.';
      return;
    }
    sessionSelect.replaceChildren(...choices.map(item=>new Option(
      date.format(new Date(item.createdAt)) + ' · ' + item.id.slice(0,8), item.id
    )));
    await choose();
    form.hidden = false;
    loaded = true;
  }));
  return panel;
}
