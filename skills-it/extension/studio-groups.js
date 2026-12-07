import {listComparisonCaptures, listComparisons, loadComparison, readComparisonSource} from './comparison-repository.js';
import {isGroupId, isGroupRevision} from './group-record.js';
import {listCaptureGroups, listGroupRevisions, loadGroupRevision, saveGroupRevision} from './group-repository.js';
import {listReviews, loadReview} from './review-repository.js';
import {mountGroupExport} from './studio-group-export.js';

const dateFormat = new Intl.DateTimeFormat('vi-VN', {dateStyle: 'short', timeStyle: 'medium'});
const numberFormat = new Intl.NumberFormat('vi-VN', {maximumFractionDigits: 2});
const readinessLabels = {stable: 'Ổn định', uncertain: 'Chưa xác nhận ổn định', changed: 'Trang đã thay đổi'};
const dimensions = viewport => viewport?.width > 0 && viewport.height > 0
  ? `${numberFormat.format(viewport.width)} × ${numberFormat.format(viewport.height)} CSS px` : '';
const groupLink = (id, revision) => `#groups/${id}/${revision}`;
const pairLink = id => `#compare/pair/${id}`;
const reviewStatuses = {draft: 'Chưa duyệt', 'needs-changes': 'Cần sửa', accepted: 'Đã duyệt'};

function create(tag, text, className) {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (className) node.className = className;
  return node;
}

function link(text, href) {
  const node = create('a', text);
  node.href = href;
  return node;
}

function timestamp(value) {
  const date = new Date(value);
  return value && Number.isFinite(date.getTime()) ? dateFormat.format(date) : 'Chưa ghi thời gian';
}

function captureLabel(record) {
  return record.title || record.url || 'Bản chụp';
}

function sourceLimits(record) {
  const limits = [];
  if (record.schemaVersion === 1) limits.push('Capture v1 · chỉ tham khảo');
  if (record.screenshot?.partial) limits.push('Chụp một phần');
  limits.push(readinessLabels[record.readiness?.status] || 'Chưa ghi trạng thái ổn định');
  if (!record.environment?.rendererSessionId && record.schemaVersion !== 1) limits.push('Thiếu thông tin môi trường');
  return limits.join(' · ');
}

function parseRoute(hash) {
  const tokens = hash.slice(1).split('/').map(decodeURIComponent);
  if (tokens.length === 1) return {kind: 'library'};
  if (tokens[1] === 'new' && tokens.length <= 3) return {kind: 'new', from: tokens[2] || ''};
  const revision = Number(tokens[2]);
  if (tokens.length === 3 && isGroupId(tokens[1]) && isGroupRevision(revision) && String(revision) === tokens[2])
    return {kind: 'saved', id: tokens[1], revision};
  throw new Error('Đường dẫn bộ tham chiếu không hợp lệ. Hãy mở danh sách để chọn lại.');
}

export function mountGroups(root, hash) {
  const $ = name => root.querySelector(`#group-${name}`);
  const lifetime = new AbortController();
  const events = {signal: lifetime.signal};
  const previews = new Map();
  let record = null;
  let latestRevision = null;
  let captures = [];
  let rows = [];
  let matrixLifetime;

  function heading(text) {
    $('title').textContent = text;
    document.title = `${text} — Skills IT`;
    $('title').focus();
  }

  function showPanel(panel) {
    matrixLifetime?.abort();
    for (const id of ['library', 'saved', 'editor']) $(id).hidden = id !== panel;
    $('back').hidden = panel === 'library';
    $('create').hidden = panel === 'editor';
  }

  function message(text, kind = '') {
    const status = $('message');
    status.textContent = text;
    status.className = `message ${kind}`;
    status.hidden = !text;
  }

  function editorMessage(text, error = false) {
    const status = $('editor-message');
    status.textContent = text;
    status.dataset.kind = error ? 'error' : '';
    status.hidden = !text;
    if (error) status.focus();
  }

  function clearPreview(container) {
    const old = previews.get(container);
    if (old?.url) URL.revokeObjectURL(old.url);
    previews.delete(container);
    container.replaceChildren();
  }

  function clearPreviews() {
    for (const container of previews.keys()) clearPreview(container);
  }

  async function showSource(container, captureId, {expectedHash, showViewport = true} = {}) {
    clearPreview(container);
    const notice = create('p', captureId ? 'Đang xác minh ảnh nguồn…' : 'Chưa có capture', 'group-muted');
    container.append(notice);
    if (!captureId) return null;
    const reading = {};
    previews.set(container, reading);
    let source;
    try { source = await readComparisonSource(captureId, expectedHash); } catch { /* Keep the same recovery message. */ }
    if (lifetime.signal.aborted || previews.get(container) !== reading) return null;
    if (!source?.png || !source.ref || !dimensions(source.record.viewport)) {
      notice.textContent = 'Không xác minh được ảnh nguồn. Hãy chọn bản chụp khác.';
      notice.dataset.kind = 'error';
      return null;
    }

    const {record: capture} = source;
    const image = create('img');
    image.alt = `Ảnh nguồn – ${captureLabel(capture)}`;
    image.loading = 'lazy';
    reading.url = URL.createObjectURL(source.png);
    image.src = reading.url;
    const details = create('div');
    details.append(link(captureLabel(capture), `#${encodeURIComponent(captureId)}`));
    if (capture.url) details.append(create('p', capture.url, 'group-muted'));
    const clip = dimensions(capture.screenshot?.clipCss || capture.selection?.rect);
    const geometry = [showViewport ? `Khung nhìn ${dimensions(capture.viewport)}` : '', clip ? `Vùng chụp ${clip}` : '']
      .filter(Boolean).join(' · ');
    if (geometry) details.append(create('p', geometry, 'group-muted'));
    details.append(
      create('p', sourceLimits(capture), 'group-muted'));
    container.replaceChildren(image, details);
    return source.ref;
  }

  async function showLibrary() {
    heading('Bộ tham chiếu');
    showPanel('library');
    const groups = await listCaptureGroups();
    if (lifetime.signal.aborted) return;
    $('empty').hidden = groups.length > 0;
    for (const group of groups) {
      const item = create('li');
      const summary = create('div');
      const href = groupLink(group.id, group.revision);
      summary.append(link(group.label, href),
        create('p', `Phiên bản ${group.revision} · ${group.variants.length} mục · ${timestamp(group.createdAt)}`, 'group-muted'));
      const open = link('Mở bộ', href);
      open.className = 'button secondary';
      open.setAttribute('aria-label', `Mở bộ ${group.label}`);
      item.append(summary, open);
      $('list').append(item);
    }
  }

  function showMatrix(current, revisions) {
    clearPreviews();
    record = current;
    latestRevision = revisions[0]?.revision;
    heading(record.label);
    showPanel('saved');
    matrixLifetime = new AbortController();
    const {signal} = matrixLifetime;
    mountGroupExport($('export'), current, signal);
    const historical = record.revision !== latestRevision;
    const required = record.variants.filter(variant => variant.required).length;
    $('scope').textContent = `${record.variants.length} mục · ${required} bắt buộc${historical ? ' · Phiên bản cũ' : ''}`;
    $('saved-notes').textContent = record.notes;
    $('revision').replaceChildren(...revisions.map(revision => new Option(
      `Phiên bản ${revision.revision} · ${timestamp(revision.createdAt)}`, String(revision.revision))));
    $('revision').value = String(record.revision);
    $('edit').hidden = historical;
    $('matrix').replaceChildren();
    const approved = new Set();
    function updateSummary() {
      const count = approved.size;
      $('approval').textContent = !required ? 'Chưa có mục bắt buộc để kết luận duyệt.' :
        count === required ? 'Đã duyệt các mục bắt buộc của bộ tham chiếu' :
          `Đã duyệt ${count}/${required} mục bắt buộc`;
      $('approval').dataset.status = required && count === required ? 'accepted' : '';
    }
    updateSummary();
    const history = Promise.all([listComparisons({groupId: current.id, groupRevision: current.revision}),
      listComparisonCaptures()]).then(([pairs, captures]) => {
      const names = new Map(captures.map(capture => [capture.id, captureLabel(capture)]));
      return {pairs, names};
    });
    for (const variant of record.variants) {
      const row = create('li');
      const summary = create('div');
      summary.append(create('h3', variant.label, 'group-variant-name'),
        create('p', `${dimensions(variant.viewport)} · ${variant.stateLabel}`, 'group-muted'),
        create('p', variant.required ? 'Bắt buộc' : 'Tùy chọn', 'group-muted'));
      if (variant.preparationNotes) summary.append(create('p', variant.preparationNotes, 'group-notes'));
      const source = create('div', null, 'group-source');
      const review = create('div', null, 'group-review');
      row.append(summary, source, review);
      $('matrix').append(row);
      const reference = showSource(source, variant.reference.captureId,
        {expectedHash: variant.reference.contentHash, showViewport: false});
      void showVariantReviews(review, current, variant, reference, history, signal, accepted => {
        if (!variant.required) return;
        if (accepted) approved.add(variant.id);
        else approved.delete(variant.id);
        updateSummary();
      });
    }
  }

  async function loadMatrix(id, revision) {
    const [current, revisions] = await Promise.all([loadGroupRevision(id, revision), listGroupRevisions(id)]);
    if (!lifetime.signal.aborted) showMatrix(current, revisions);
  }

  function updateEditorRows() {
    $('add').disabled = rows.length >= 30;
    rows.forEach((row, index) => {
      row.node.querySelector('legend').textContent = `Mục ${index + 1}`;
      row.node.querySelector('[data-remove]').setAttribute('aria-label', `Bỏ mục ${index + 1}`);
    });
  }

  function appendVariant(variant = null, from = '') {
    const node = $('variant-template').content.firstElementChild.cloneNode(true);
    const field = name => node.querySelector(`[data-field="${name}"]`);
    const select = field('capture');
    const preview = node.querySelector('[data-preview]');
    const row = {node, field, id: variant?.id ?? null, ref: null};
    const captureId = variant?.reference.captureId || from;
    select.append(new Option('Chọn bản chụp nguồn', ''));
    for (const entry of captures) select.append(new Option(
      [captureLabel(entry), dimensions(entry.viewport), timestamp(entry.createdAt)].filter(Boolean).join(' · '), entry.id));
    if (captureId && !captures.some(entry => entry.id === captureId)) {
      select.append(new Option('Bản chụp đang thiếu', captureId));
    }
    select.value = captureId;
    field('label').value = variant?.label || '';
    field('stateLabel').value = variant?.stateLabel || 'default';
    field('preparationNotes').value = variant?.preparationNotes || '';
    field('required').checked = variant?.required ?? true;
    rows.push(row);
    $('variants').append(node);
    updateEditorRows();

    let selection = 0;
    async function verify(expectedHash) {
      const attempt = ++selection;
      row.ref = null;
      const ref = await showSource(preview, select.value, {expectedHash});
      if (!lifetime.signal.aborted && attempt === selection && rows.includes(row)) row.ref = ref;
    }
    select.addEventListener('change', () => {
      $('confirm').checked = false;
      editorMessage('');
      void verify();
    }, events);
    node.querySelector('[data-remove]').addEventListener('click', () => {
      clearPreview(preview);
      rows = rows.filter(item => item !== row);
      node.remove();
      if (select.value) $('confirm').checked = false;
      updateEditorRows();
      $('add').focus();
    }, events);
    void verify(variant?.reference.contentHash);
    return row;
  }

  async function startEditor(from = '') {
    const entries = await listComparisonCaptures();
    if (lifetime.signal.aborted) return;
    clearPreviews();
    captures = entries;
    rows = [];
    $('editor').reset();
    $('editor').inert = false;
    $('variants').replaceChildren();
    $('name').value = record?.label || '';
    $('notes').value = record?.notes || '';
    $('reload').hidden = true;
    editorMessage('');
    showPanel('editor');
    heading(record ? 'Chỉnh sửa bộ tham chiếu' : 'Tạo bộ tham chiếu');
    if (record) for (const variant of record.variants) appendVariant(variant);
    else appendVariant(null, from);
    $('name').focus();
  }

  function draftFromForm() {
    const variants = [];
    for (const [index, row] of rows.entries()) {
      const required = row.field('required').checked;
      const captureId = row.field('capture').value;
      if (!captureId && !required) continue;
      if (!captureId) throw new Error(`Hãy chọn ảnh nguồn cho mục bắt buộc ${index + 1}.`);
      if (row.ref?.captureId !== captureId) throw new Error(`Hãy xác minh hoặc chọn lại ảnh nguồn cho mục ${index + 1}.`);
      variants.push({id: row.id, label: row.field('label').value, stateLabel: row.field('stateLabel').value,
        preparationNotes: row.field('preparationNotes').value, required, reference: row.ref});
    }
    return {label: $('name').value, notes: $('notes').value, variants};
  }

  showPanel(null);
  $('list').replaceChildren();
  $('matrix').replaceChildren();
  $('variants').replaceChildren();
  $('empty').hidden = true;
  heading('Bộ tham chiếu');
  message('Đang đọc bộ tham chiếu…', 'working');
  $('revision').addEventListener('change', () => { location.hash = groupLink(record.id, $('revision').value); }, events);
  $('edit').disabled = false;
  $('edit').addEventListener('click', async () => {
    $('edit').disabled = true;
    try { await startEditor(); }
    catch (error) { if (!lifetime.signal.aborted) message(error.message, 'error'); }
    finally { if (!lifetime.signal.aborted) $('edit').disabled = false; }
  }, events);
  $('add').addEventListener('click', () => appendVariant().field('label').focus(), events);
  $('cancel').addEventListener('click', () => {
    if (!record) { location.hash = '#groups'; return; }
    void loadMatrix(record.id, record.revision).catch(error => {
      if (!lifetime.signal.aborted) editorMessage(error.message, true);
    });
  }, events);
  $('reload').addEventListener('click', async () => {
    try {
      const [latest] = await listGroupRevisions(record.id);
      if (!lifetime.signal.aborted) location.hash = latest ? groupLink(latest.id, latest.revision) : '#groups';
    } catch (error) { if (!lifetime.signal.aborted) editorMessage(error.message, true); }
  }, events);
  $('editor').addEventListener('submit', async event => {
    event.preventDefault();
    if ($('editor').inert) return;
    try {
      const draft = draftFromForm();
      $('editor').inert = true;
      editorMessage('');
      message('Đang lưu bộ tham chiếu…', 'working');
      const saved = await saveGroupRevision(draft, record && {id: record.id, revision: record.revision});
      if (!lifetime.signal.aborted) location.hash = groupLink(saved.id, saved.revision);
    } catch (error) {
      if (lifetime.signal.aborted) return;
      $('editor').inert = false;
      message('');
      $('reload').hidden = error.code !== 'GROUP_REVISION_CONFLICT';
      editorMessage(error.code === 'AUDIT_REF_MISSING' ? 'Ảnh nguồn đã thay đổi. Hãy chọn lại ảnh rồi thử lưu.' : error.message, true);
    }
  }, events);

  void (async () => {
    const route = parseRoute(hash);
    if (route.kind === 'library') await showLibrary();
    else if (route.kind === 'new') await startEditor(route.from);
    else await loadMatrix(route.id, route.revision);
    if (!lifetime.signal.aborted) message('');
  })().catch(error => { if (!lifetime.signal.aborted) message(error.message, 'error'); });

  return () => {
    lifetime.abort();
    matrixLifetime?.abort();
    clearPreviews();
  };
}

async function showVariantReviews(root, group, variant, reference, history, signal, onApproval) {
  const state = create('p', 'Đang đọc kết quả…', 'group-review-status');
  state.setAttribute('role', 'status');
  root.append(state);
  try {
    const [verifiedReference, {pairs, names}] = await Promise.all([reference, history]);
    if (signal.aborted) return;
    const slot = `${group.id}/${group.revision}/${variant.id}`;
    if (verifiedReference)
      root.append(link('Ghép bản dựng', `#compare/group/${slot}`));
    const matching = pairs.filter(pair => pair.variantId === variant.id &&
      pair.reference.captureId === variant.reference.captureId &&
      pair.reference.contentHash === variant.reference.contentHash);
    if (!matching.length) {
      state.textContent = verifiedReference ? 'Chưa ghép cặp' : 'Chưa thể duyệt mục này';
      return;
    }
    const historyList = create('details');
    historyList.append(create('summary', `${matching.length} cặp đã lưu`));
    const control = create('label', 'Báo cáo hiện hành', 'group-field');
    const select = create('select');
    select.setAttribute('aria-label', `Báo cáo hiện hành · ${variant.label}`);
    select.append(new Option('Chọn báo cáo', ''));
    control.append(select);
    const currentReport = link('Mở báo cáo', '#');
    currentReport.hidden = true;
    root.append(historyList, control, currentReport);
    const reports = new Map();
    const groups = await Promise.all(matching.map(async pair => {
      const candidate = names.get(pair.candidate.captureId) || 'Bản dựng';
      const label = `${candidate} · ${timestamp(pair.createdAt)} · ${pair.id.slice(0, 8)}`;
      const rows = await listReviews(pair.id);
      return {pair, label, rows};
    }));
    if (signal.aborted) return;
    for (const {pair, label, rows} of groups) {
      const suffix = pair.status === 'reference-only' ? ' · Chỉ tham khảo' : '';
      historyList.append(link(label + suffix, pairLink(pair.id)));
      if (!rows.length) continue;
      const options = create('optgroup');
      options.label = label;
      for (const report of rows) {
        reports.set(report.id, pair.id);
        options.append(new Option(
          `${reviewStatuses[report.status]} · ${timestamp(report.createdAt)} · ${report.id.slice(0, 8)}`, report.id));
      }
      select.append(options);
    }
    control.hidden = !reports.size;
    const key = `rebuild-lens/group-review/${slot}`;
    let generation = 0;
    const showStatus = (text, kind = '') => {
      state.textContent = text;
      state.dataset.status = kind;
      onApproval(kind === 'accepted');
    };
    async function refresh() {
      const request = ++generation;
      try {
        const id = localStorage.getItem(key) || '';
        const pairId = reports.get(id);
        select.value = pairId ? id : '';
        currentReport.hidden = !pairId;
        if (pairId) currentReport.href = `${pairLink(pairId)}/review/${id}`;
        if (!verifiedReference) return showStatus('Chưa thể duyệt mục này');
        if (!id) return showStatus(reports.size ? 'Chưa chọn báo cáo' : 'Chưa có báo cáo');
        showStatus('Đang xác minh báo cáo…');
        if (!pairId) throw new Error();
        const [report, pair] = await Promise.all([loadReview(id), loadComparison(pairId)]);
        if (signal.aborted || generation !== request) return;
        if (report.comparisonId !== pairId || pair.status === 'invalid') throw new Error();
        if (report.status === 'accepted') {
          const {acceptance} = report;
          const base = await loadReview(acceptance.sourceReportId);
          if (signal.aborted || generation !== request) return;
          if (pair.status !== 'comparable' || acceptance.comparisonHash !== pair.comparison.contentHash ||
              base.comparisonId !== pairId || base.contentHash !== acceptance.sourceReportHash) throw new Error();
        }
        showStatus(reviewStatuses[report.status], report.status);
      } catch {
        if (!signal.aborted && generation === request) showStatus('Không xác minh được báo cáo', 'invalid');
      }
    }
    select.addEventListener('change', () => {
      try {
        if (select.value) localStorage.setItem(key, select.value);
        else localStorage.removeItem(key);
        void refresh();
      } catch {
        generation++;
        currentReport.hidden = true;
        showStatus('Không lưu được lựa chọn báo cáo', 'invalid');
      }
    }, {signal});
    window.addEventListener('storage', event => {
      if (event.key === key || event.key === null) void refresh();
    }, {signal});
    await refresh();
  } catch {
    if (!signal.aborted) {
      state.textContent = 'Không đọc được lịch sử duyệt';
      state.dataset.status = 'invalid';
    }
  }
}
