import {requestAudit} from './audit-ui.js';
import {downloadObservationPack} from './observation-export.js';
import {motionReviewPanel} from './studio-motion-review.js';

const view = id => document.getElementById(id);
const format = new Intl.NumberFormat('vi-VN', {maximumFractionDigits:1});
const time = new Intl.DateTimeFormat('vi-VN', {dateStyle:'short',timeStyle:'short'});
const statusText = {
  recording:'Đang quan sát', completed:'Đã kết thúc', interrupted:'Bị gián đoạn',
  failed:'Thiếu dữ liệu ở cuối phiên', cancelled:'Đã hủy', saved:'Đã lưu'
};
const idKey = id => 'observation-job:' + id;

let source = null, jobId = null, timer = null, epoch = 0;

function status(message) {
  const output = view('observation-status');
  if (output.textContent !== message) output.textContent = message;
}

function item(tag, text) {
  const node = document.createElement(tag);
  node.textContent = text;
  return node;
}

export function clearObservation() {
  epoch++;
  clearTimeout(timer);
  timer = null;
  source = jobId = null;
  for (const id of ['observation-form','observation-controls','observation-final-actions','observation-timeline',
    'observation-marker-form']) {
    view(id).hidden = true;
  }
  view('observation-history').replaceChildren();
}

async function history(ownEpoch) {
  const {items} = await requestAudit('LIST_OBSERVATION_SESSIONS', {analysisId:source.id});
  if (ownEpoch !== epoch) return;
  view('observation-history').replaceChildren(...items.map(record => {
    const button = item('button', time.format(new Date(record.createdAt)) + ' · ' + statusText[record.status]);
    button.type = 'button';
    button.className = 'button secondary';
    button.addEventListener('click',() => timeline(record.id, ownEpoch).catch(error => status(error.message)));
    return button;
  }));
}

async function timeline(id, ownEpoch) {
  const {record} = await requestAudit('GET_OBSERVATION_SESSION',{jobId:id});
  if (ownEpoch !== epoch) return;
  const container = view('observation-timeline');
  container.hidden = false;
  const heading = item('h3', 'Mẫu đã lưu');
  const count = record.tracks.reduce((total,track) => total + track.samples.length, 0);
  const caption = item('p', statusText[record.status] + ' · ' + format.format(record.elapsedMs / 1000) +
    ' giây · ' + count + ' mẫu · ' + record.gaps.length + ' khoảng gián đoạn');
  const marks = document.createElement('ul');
  for (const checkpoint of record.checkpoints) {
    const label = checkpoint.label + ' · ' + format.format(checkpoint.requestedAtMs) + ' ms';
    marks.append(item('li', label + (checkpoint.resourceId ? ' · Có ảnh cắt' : ' · Mốc chữ')));
  }
  marks.hidden = !record.checkpoints.length;
  const table = document.createElement('table');
  const header = table.createTHead().insertRow();
  const body = table.createTBody();
  const points = record.tracks.flatMap(track => track.samples.map(sample => ({nodeKey:track.nodeKey,...sample})));
  const hasVideo = points.some(sample=>sample.properties.videoFrame);
  for (const label of ['Thời điểm','Mục tiêu','Vị trí CSS','Opacity',...(hasVideo ? ['Khung video'] : [])])
    header.append(item('th',label));
  points.sort((a,b) => a.tMs-b.tMs);
  let shown = 0;
  function appendRows() {
    for (const sample of points.slice(shown, shown + 30)) {
      const row = body.insertRow();
      const {rect,opacity} = sample.properties;
      for (const value of [format.format(sample.tMs) + ' ms',sample.nodeKey,
        format.format(rect.x) + ', ' + format.format(rect.y) + ' px',opacity === null ? '—' : format.format(opacity)]) {
        row.append(item('td',value));
      }
      if (hasVideo) {
        const frame = sample.properties.videoFrame;
        const source = frame?.sourceRevision ? ` · Nguồn ${frame.sourceRevision}` : '';
        row.append(item('td',frame ? `${frame.width} × ${frame.height} media px · ${format.format(frame.mediaTime)} giây${source}` : '—'));
      }
    }
    shown += 30;
    more.hidden = shown >= points.length;
  }
  const more = item('button','Hiện thêm mẫu');
  more.type = 'button';
  more.className = 'button secondary';
  more.addEventListener('click',appendRows);
  appendRows();
  const videoEvents = record.events.filter(event => event.type === 'video');
  const videoTimeline = item('details');
  videoTimeline.hidden = !videoEvents.length;
  if (videoEvents.length) {
    const signals = {'source-change':'Đổi nguồn',snapshot:'Đo kích thước',loadstart:'Bắt đầu tải',emptied:'Bỏ nguồn cũ',
      loadedmetadata:'Có metadata',resize:'Đổi kích thước',playing:'Phát',pause:'Tạm dừng',waiting:'Đang chờ',
      ended:'Hết video',error:'Lỗi video'};
    const entries = item('ul');
    const moreEvents = item('button','Hiện thêm sự kiện');
    moreEvents.type = 'button';
    moreEvents.className = 'button secondary';
    let shownEvents = 0;
    function appendEvents() {
      for (const event of videoEvents.slice(shownEvents,shownEvents + 30)) {
        const size = event.intrinsicWidth && event.intrinsicHeight
          ? `${event.intrinsicWidth} × ${event.intrinsicHeight} CSS px nội tại` : 'Chưa rõ kích thước';
        const source = event.sourceRevision ? `Nguồn ${event.sourceRevision}` : 'Chưa có nguồn';
        const mediaTime = event.mediaTime === null ? '' : ` · Video ${format.format(event.mediaTime)} giây`;
        entries.append(item('li',`${format.format(event.tMs)} ms · ${signals[event.signal] || event.signal} · ${event.nodeKey} · ${source} · ${size}${mediaTime}`));
      }
      shownEvents += 30;
      moreEvents.hidden = shownEvents >= videoEvents.length;
    }
    moreEvents.addEventListener('click',appendEvents);
    appendEvents();
    videoTimeline.append(item('summary',`Sự kiện video (${videoEvents.length})`), entries, moreEvents);
  }
  const download = item('button', 'Tải gói quan sát ZIP');
  download.type = 'button';
  download.className = 'button secondary';
  download.addEventListener('click', () => {
    void action(download, () => downloadObservationPack(source, record).then(() =>
      status('Đã mở tải xuống gói quan sát.')));
  });
  container.replaceChildren(heading,caption,marks,videoTimeline,table,more,download,motionReviewPanel(record));
}

async function refresh(ownEpoch) {
  clearTimeout(timer);
  if (!jobId || ownEpoch !== epoch) return;
  try {
    const current = await requestAudit('GET_OBSERVATION_JOB',{jobId});
    if (ownEpoch !== epoch) return;
    const running = current.status === 'recording';
    view('observation-controls').hidden = !running;
    view('observation-marker-form').hidden = !running;
    view('observation-form').hidden = true;
    view('observation-final-actions').hidden = running || current.status === 'saved';
    view('observation-save').hidden = current.status === 'cancelled';
    status(statusText[current.status] + ' · ' + format.format(current.elapsedMs / 1000) +
      ' giây có dữ liệu · ' + current.chunks + ' phần đã nhận');
    if (running) timer = setTimeout(() => refresh(ownEpoch), 750);
    else if (current.status === 'saved') {
      await timeline(jobId, ownEpoch);
      sessionStorage.removeItem(idKey(source.id));
      jobId = null;
      view('observation-form').hidden = false;
    }
  } catch (error) {
    if (ownEpoch !== epoch) return;
    status(error.message);
    if (error.code === 'JOB_NOT_FOUND') {
      sessionStorage.removeItem(idKey(source.id));
      jobId = null;
      view('observation-controls').hidden = true;
      view('observation-marker-form').hidden = true;
      view('observation-form').hidden = false;
    }
  }
}

export function showObservation(record, saved) {
  clearObservation();
  if (!saved) { status('Lưu bản phân tích để chọn vùng quan sát.'); return; }
  source = record;
  const ownEpoch = epoch;
  const menu = view('observation-target');
  const choices = new Map(record.regions.map(region => [region.nodeKey,region.role]));
  for (const fact of record.evidence) {
    if (!fact.nodeKey) continue;
    if (fact.property === 'videoMetadata') choices.set(fact.nodeKey,'Video');
    if (fact.property === 'backingSize' && fact.api === 'HTMLCanvasElement') choices.set(fact.nodeKey,'Canvas');
    if ((fact.property === 'animations' || fact.property === 'animationDeclaration') && !choices.has(fact.nodeKey))
      choices.set(fact.nodeKey,'Hoạt ảnh');
  }
  menu.replaceChildren(...[...choices].map(([nodeKey,label])=>new Option(label + ' · ' + nodeKey,nodeKey)));
  view('observation-form').hidden = !menu.options.length;
  status(menu.options.length ? 'Tab nguồn sẽ được mở khi bắt đầu quan sát.' : 'Bản phân tích này chưa có vùng quan sát.');
  jobId = sessionStorage.getItem(idKey(record.id));
  if (jobId) void refresh(ownEpoch);
  void history(ownEpoch).catch(error => { if (ownEpoch === epoch) status(error.message); });
}

async function action(button, perform) {
  const ownEpoch = epoch;
  button.disabled = true;
  try { await perform(ownEpoch); }
  catch (error) { if (ownEpoch === epoch) status(error.message); }
  finally { button.disabled = false; }
}

view('observation-form').addEventListener('submit', event => {
  event.preventDefault();
  void action(event.submitter, async ownEpoch => {
    const id = source.id;
    const started = await requestAudit('START_OBSERVATION',{
      analysisRef:{id,contentHash:source.contentHash},
      durationMs:Number(view('observation-duration').value), targetNodeKeys:[view('observation-target').value]
    });
    sessionStorage.setItem(idKey(id),started.jobId);
    if (ownEpoch !== epoch) return;
    jobId = started.jobId;
    await refresh(ownEpoch);
  });
});

for (const button of view('observation-controls').querySelectorAll('button[data-observation-action]')) {
  button.addEventListener('click', () => {
    void action(button, async ownEpoch => {
      await requestAudit('STOP_OBSERVATION',{jobId,action:button.dataset.observationAction});
      await refresh(ownEpoch);
    });
  });
}

view('observation-save').addEventListener('click', event => {
  void action(event.currentTarget, async ownEpoch => {
    await requestAudit('SAVE_OBSERVATION',{jobId});
    await refresh(ownEpoch);
    if (ownEpoch === epoch) await history(ownEpoch);
  });
});
view('observation-marker-form').addEventListener('submit', event => {
  event.preventDefault();
  void action(event.submitter, async ownEpoch => {
    const input = view('observation-marker-label');
    const label = input.value.trim();
    if (!label) throw new Error('Nhập nhãn cho mốc.');
    const image = event.submitter.hasAttribute('data-marker-image');
    const result = await requestAudit('MARK_OBSERVATION_CHECKPOINT',{jobId,label,image});
    if (ownEpoch === epoch) {
      input.value = '';
      status(result.resourceId ? 'Đã giữ mốc và ảnh cắt.' :
        image ? 'Đã giữ mốc chữ. Ảnh không khả dụng ở mốc này.' : 'Đã giữ mốc "' + label + '".');
    }
  });
});
view('observation-discard').addEventListener('click', event => {
  void action(event.currentTarget, async ownEpoch => {
    await requestAudit('DISCARD_OBSERVATION',{jobId});
    if (ownEpoch !== epoch) return;
    sessionStorage.removeItem(idKey(source.id));
    jobId = null;
    view('observation-final-actions').hidden = true;
    view('observation-form').hidden = false;
    status('Đã bỏ bản nháp.');
  });
});
