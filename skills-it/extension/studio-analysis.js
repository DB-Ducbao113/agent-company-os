import {requestAudit} from './audit-ui.js';
import {clearObservation, showObservation} from './studio-observation.js';

const view = id => document.getElementById(id);
const formatNumber = new Intl.NumberFormat('vi-VN', {maximumFractionDigits: 1});
const formatDate = new Intl.DateTimeFormat('vi-VN', {dateStyle:'medium', timeStyle:'short'});
const labels = {measured:'Đã đo', inferred:'Suy luận', unknown:'Chưa rõ', layout:'Bố cục',
  media:'Video', motion:'Chuyển động', depth:'Chiều sâu'};
const roles = {main:'Nội dung chính', section:'Mục nội dung', article:'Bài viết', header:'Đầu trang',
  footer:'Cuối trang', nav:'Điều hướng', aside:'Nội dung bên', element:'Vùng bố cục'};
const limitations = {
  OUTSIDE_MAIN_DOM_COVERAGE:'Có nội dung ngoài phạm vi DOM chính.',
  ACTIVE_WORK_BUDGET:'Đã đạt giới hạn thời gian đọc trong trình duyệt.',
  WALL_TIME_BUDGET:'Đã đạt thời hạn quét.',
  ELEMENT_LIMIT:'Đã đạt giới hạn nút DOM.',
  STYLE_LIMIT:'Đã đạt giới hạn mẫu kiểu.',
  ANIMATION_LIMIT:'Chỉ giữ tối đa 100 animation.',
  KEYFRAME_LIMIT:'Đã đạt giới hạn số keyframe.',
  VIDEO_LIMIT:'Chỉ đọc metadata tối đa 50 video.',
  RENDERER_UNKNOWN:'Loại renderer chưa xác định.',
  VISUAL_DEPTH_NOT_OBSERVED:'Chiều sâu hiển thị chưa được quan sát.',
  INTERACTION_NOT_OBSERVED:'Tương tác chưa được quan sát.',
  FRAME_SIZE_NOT_SAMPLED:'Chưa lấy mẫu kích thước khung hình đã giải mã.',
  VIDEO_METADATA_UNAVAILABLE:'Trình duyệt chưa có metadata video.'
};

function element(tag, text, className) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  if (className) node.className = className;
  return node;
}

let record = null;
let route = null;
let revision = 0;
let findingsLimit = 24;
let historyCursor = null;

export function analysisRoute(hash) {
  if (hash === '#analysis') return {type:'history'};
  const source = /^#analysis\/(\d+)$/.exec(hash);
  if (source && Number.isSafeInteger(Number(source[1]))) return {type:'current',tabId:Number(source[1])};
  const saved = /^#saved-analysis\/([0-9a-f-]{36})$/i.exec(hash);
  if (saved) return {type:'saved',id:saved[1]};
  return null;
}

function status(text, error = false) {
  const line = view('analysis-status');
  line.textContent = text;
  line.classList.toggle('is-error', error);
}

function sampleValue(fact) {
  const value = fact.value;
  if (fact.property === 'videoMetadata') {
    const dimensions = value.intrinsicWidth ? value.intrinsicWidth + ' × ' + value.intrinsicHeight : 'Chưa xác định';
    return dimensions + (value.dimensionsLabel?.includes('4K') ? ' · ' + value.dimensionsLabel.replaceAll('_', ' ') : '');
  }
  if (fact.property === 'backingSize') return value.backingWidth + ' × ' + value.backingHeight + ' px';
  if (fact.property === 'borderBox') return formatNumber.format(value.width) + ' × ' + formatNumber.format(value.height) + ' CSS px';
  if (fact.property === 'layout') return value.display;
  if (fact.property === 'typography') return [value.fontFamily, value.fontSize].filter(Boolean).join(' · ');
  if (fact.property === 'animations') return value.length + ' animation';
  if (fact.property === 'cssDepth') return value.perspective === 'none' ? value.transformStyle : value.perspective;
  return fact.api;
}

function renderFindings(revealId = null) {
  const kind = view('analysis-kind').value;
  const region = view('analysis-region').value;
  const matches = record.findings.filter(finding => (!kind || finding.kind === kind) && (!region || finding.regionId === region));
  if (revealId !== null) findingsLimit = Math.max(findingsLimit, matches.findIndex(finding => finding.id === revealId) + 1);
  view('analysis-findings-count').textContent = formatNumber.format(matches.length) + ' mục';
  view('analysis-more-findings').hidden = findingsLimit >= matches.length;
  const evidence = new Map(record.evidence.map(fact => [fact.id, fact]));
  const cards = matches.slice(0, findingsLimit).map(finding => {
    const item = element('details', undefined, 'analysis-finding');
    item.id = 'analysis-finding-' + finding.id;
    item.open = finding.id === revealId;
    const header = element('summary');
    const facts = finding.evidenceRefs.map(ref => evidence.get(ref.evidenceId)).filter(Boolean);
    const heading = element('span', undefined, 'analysis-finding-label');
    heading.append(element('span', finding.claim));
    const values = facts.filter(fact => ['borderBox','layout','videoMetadata','animations','backingSize','cssDepth']
      .includes(fact.property)).slice(0, 2).map(sampleValue).filter(Boolean);
    heading.append(element('small', [...finding.nodeKeys, ...values].join(' · ')));
    header.append(element('span', labels[finding.kind] ?? finding.kind, 'analysis-finding-kind'),
      heading, element('span', labels[finding.tier] ?? finding.tier, 'analysis-tier'));
    item.append(header);
    if (finding.limitations.length) {
      item.append(element('p', finding.limitations.map(code => limitations[code] ?? code).join(' ')));
    }
    for (const fact of facts) {
      const line = element('details', undefined, 'analysis-fact');
      const title = element('summary');
      title.append(element('strong', sampleValue(fact) ?? fact.property), element('span', fact.api));
      line.append(title, element('pre', JSON.stringify(fact.value, null, 2)));
      item.append(line);
    }
    return item;
  });
  view('analysis-findings').replaceChildren(...cards);
  if (revealId !== null) view('analysis-finding-' + revealId)?.querySelector('summary').focus();
}

function metric(label, value, max) {
  const row = element('div');
  const line = element('div', undefined, 'analysis-metric-label');
  line.append(element('span', label), element('strong', formatNumber.format(value) + ' / ' + formatNumber.format(max)));
  const progress = element('progress');
  progress.value = value;
  progress.max = max;
  progress.setAttribute('aria-label', label);
  row.append(line, progress);
  return row;
}

function render(snapshot) {
  record = snapshot;
  findingsLimit = 24;
  const {coverage} = snapshot;
  view('analysis-content').hidden = false;
  showObservation(snapshot, route.type === 'saved');
  view('analysis-source').textContent = snapshot.url ?? '';
  view('analysis-save').hidden = route.type !== 'current';
  view('analysis-save-limit').hidden = route.type !== 'current';
  view('analysis-delete').hidden = route.type !== 'saved';
  view('analysis-coverage').hidden = false;
  view('analysis-metrics').replaceChildren(metric('Nút DOM', coverage.visitedElements, 5000),
    metric('Mẫu kiểu', coverage.styledElements, 200));
  const {width, height} = coverage.observedViewport;
  view('analysis-frame-scope').textContent = width + ' × ' + height + ' CSS px · ' +
    (snapshot.scope.mode === 'selected-region' ? 'Vùng đã chọn' : 'Khung chính');
  view('analysis-limitations').replaceChildren(...coverage.limitedReasons.map(code => element('li', limitations[code] ?? code)));
  view('analysis-recommendations').hidden = snapshot.recommendations.length === 0;
  const findings = new Map(snapshot.findings.map(finding => [finding.id, finding]));
  view('analysis-recommendation-list').replaceChildren(...snapshot.recommendations.map(recommendation => {
    const row = element('li');
    const title = element('strong', recommendation.technique);
    row.append(title, element('p', recommendation.summary));
    if (recommendation.missingInputs.length) {
      row.append(element('p', 'Cần thêm ' + recommendation.missingInputs.join(' '), 'analysis-recommendation-note'));
    }
    const details = element('details', undefined, 'analysis-fact');
    const steps = element('ol');
    steps.append(...recommendation.validationSteps.map(step => element('li', step)));
    details.append(element('summary', 'Thông số và cách kiểm tra'),
      element('pre', JSON.stringify(recommendation.parameters, null, 2)), steps);
    for (const id of recommendation.findingIds) {
      const finding = findings.get(id);
      const button = element('button', 'Xem bằng chứng · ' + (labels[finding.tier] ?? finding.tier), 'button secondary');
      button.type = 'button';
      button.addEventListener('click', () => {
        view('analysis-kind').value = '';
        view('analysis-region').value = finding.regionId ?? '';
        renderFindings(finding.id);
      });
      details.append(button);
    }
    row.append(details);
    return row;
  }));
  view('analysis-kind').value = '';
  const select = view('analysis-region');
  select.replaceChildren(new Option('Tất cả vùng', ''), ...snapshot.regions.map(region =>
    new Option((roles[region.role] ?? region.role) + ' · ' + region.nodeKey, region.id)));
  renderFindings();
  const coverageLabel = coverage.status === 'partial' ? 'Phạm vi có giới hạn' : 'Đã quét phạm vi này';
  status((route.type === 'saved' ? 'Đã lưu' : 'Kết quả tạm') + ' · ' + coverageLabel + ' · ' +
    formatDate.format(new Date(snapshot.createdAt)));
}

async function renderHistory(epoch, reset) {
  if (reset) {
    historyCursor = null;
    view('analysis-history').replaceChildren();
  }
  const result = await requestAudit('LIST_AUDIT_RECORDS', {
    kind:'analysis', limit:12, ...(historyCursor ? {cursor:historyCursor} : {})
  });
  if (epoch !== revision) return;
  historyCursor = result.cursor;
  if (!result.items.length && reset) view('analysis-history').append(element('li', 'Chưa có bản phân tích đã lưu.'));
  for (const item of result.items) {
    const row = element('li');
    const link = element('a', formatDate.format(new Date(item.createdAt)));
    link.href = '#saved-analysis/' + item.id;
    if (route?.id === item.id) link.setAttribute('aria-current', 'page');
    link.append(element('small', formatNumber.format(item.counts.findings) + ' mục bằng chứng'));
    row.append(link);
    view('analysis-history').append(row);
  }
  view('analysis-more-history').hidden = !historyCursor;
}

export async function loadAnalysis(nextRoute) {
  const epoch = ++revision;
  route = nextRoute;
  record = null;
  clearObservation();
  view('analysis-save').hidden = view('analysis-delete').hidden = true;
  view('analysis-save-limit').hidden = true;
  view('analysis-delete').textContent = 'Xóa bản lưu';
  view('analysis-content').hidden = view('analysis-coverage').hidden = true;
  view('analysis-title').textContent = route.type === 'history' ? 'Phân tích đã lưu' : 'Phân tích trang';
  view('analysis-source').textContent = '';
  status('Đang đọc phân tích…');
  const history = renderHistory(epoch, true).catch(error => {
    if (epoch === revision) view('analysis-history').replaceChildren(element('li', error.message));
  });
  try {
    if (route.type === 'history') {
      status('Chọn một bản phân tích trong lịch sử để xem bằng chứng.');
    } else {
      const result = route.type === 'saved'
        ? await requestAudit('GET_AUDIT_RECORD', {kind:'analysis', id:route.id})
        : await requestAudit('GET_CURRENT_ANALYSIS', {tabId:route.tabId});
      if (epoch === revision) render(result.record);
    }
  } catch (error) {
    if (epoch === revision) status(error.message, error.code !== 'AUDIT_RESULT_EXPIRED');
  }
  await history;
}

view('analysis-refresh').addEventListener('click', () => loadAnalysis(route));
view('analysis-more-history').addEventListener('click', () => {
  renderHistory(revision, false).catch(error => status(error.message, true));
});
for (const id of ['analysis-kind','analysis-region']) {
  view(id).addEventListener('change', () => { findingsLimit = 24; renderFindings(); });
}
view('analysis-more-findings').addEventListener('click', () => { findingsLimit += 24; renderFindings(); });

view('analysis-save').addEventListener('click', async event => {
  const button = event.currentTarget;
  const epoch = revision;
  button.disabled = true;
  try {
    const result = await requestAudit('SAVE_ANALYSIS', {ephemeralAnalysisId:record.id});
    if (epoch === revision) location.hash = '#saved-analysis/' + result.id;
  } catch (error) {
    if (epoch === revision) status(error.message, true);
  } finally { button.disabled = false; }
});

view('analysis-delete').addEventListener('click', async event => {
  const button = event.currentTarget;
  if (button.textContent !== 'Xác nhận xóa') {
    button.textContent = 'Xác nhận xóa';
    status('Xóa bản phân tích này khỏi lịch sử trên máy?');
    return;
  }
  const epoch = revision;
  button.disabled = true;
  try {
    await requestAudit('DELETE_AUDIT_RECORD', {kind:'analysis', id:record.id});
    if (epoch === revision) location.hash = '#analysis';
  } catch (error) {
    if (epoch === revision) status(error.message, true);
  } finally { button.disabled = false; }
});
