import {auditError,requestAudit} from './audit-ui.js';
import {createSitePolicyStore,hostPatternForOrigin} from './audit/site-policy.js';
import {getCapture} from './db.js';

const accessCopy = {
  empty:'Mở trang web bạn muốn chụp, sau đó bấm Skills IT → Mở Studio.',
  closed:'Tab nguồn đã đóng hoặc chuyển cửa sổ. Mở Skills IT trên trang bạn muốn chụp.',
  changed:'Trang nguồn đã đổi địa chỉ hoặc mất quyền. Về trang nguồn và bấm Skills IT → Mở Studio.',
  loading:'Trang nguồn đang tải. Các nút chụp sẽ mở khi trang sẵn sàng.',
  blocked:'Trình duyệt chưa cho phép đọc trang này. Kiểm tra quyền trên trang nguồn hoặc chọn trang web khác.',
  ready:'Sẵn sàng chụp. Quyền từ nút Skills IT áp dụng cho tab nguồn này.'
};
const panelAccessCopy = {
  empty:'Bấm Skills IT trên tab muốn chụp.',
  closed:'Tab nguồn đã đóng. Bấm Skills IT trên tab đang xem.',
  changed:'Trang đã đổi hoặc mất quyền. Bấm lại Skills IT.',
  inactive:'Bấm Skills IT để chọn tab đang xem.',
  loading:'Trang đang tải…',
  blocked:'Chrome giới hạn quyền trên trang này. Hãy chọn trang khác.',
  ready:'Sẵn sàng chụp'
};

export function mountCaptureSetup(root, send, panelWindowId=null) {
  const el = id => root.querySelector('#setup-'+id);
  const inPanel = panelWindowId !== null;
  const policies = createSitePolicyStore();
  const lifetime = new AbortController();
  const {signal} = lifetime;
  let workspace = {state:'empty'};
  let picking = false;
  let busy = false;
  let revision = 0;
  let site = null;
  if (inPanel) {
    el('pick').textContent = 'Chọn vùng';
    el('page').textContent = 'Chụp trang';
    el('analysis').before(el('latest'));
  }

  function status(id, text, error=false) {
    const target = el(id);
    target.textContent = text;
    target.classList.toggle('is-error', error);
    target.hidden = !text;
  }

  function render() {
    const ready = workspace.state === 'ready';
    const source = workspace.source;
    el('source-title').textContent = source?.title || source?.origin || 'Chưa có trang nguồn';
    el('source-title').title = el('source-title').textContent;
    el('source-origin').textContent = source && source.title ? source.origin : '';
    el('source-origin').title = el('source-origin').textContent;
    el('access-text').textContent = (inPanel && panelAccessCopy[workspace.state]) || accessCopy[workspace.state];
    el('access-text').dataset.state = workspace.state;
    el('return').hidden = inPanel || !source || workspace.state === 'closed';
    el('return').disabled = busy;
    el('cancel').hidden = !inPanel || !picking;
    el('cancel').disabled = busy;
    el('pick').disabled = !ready || busy || picking;
    el('page').disabled = !ready || busy || picking;
    el('scan').disabled = !ready || busy || picking;
    el('analysis-permission').disabled = !site || busy || picking;
    el('analysis-permission').textContent = inPanel
      ? site?.enabled ? 'Tắt phân tích' : site?.permitted ? 'Bật phân tích' : 'Cấp quyền'
      : site?.enabled ? 'Tắt phân tích cho địa chỉ này'
      : site?.permitted ? 'Bật phân tích' : 'Cấp quyền và bật phân tích';
    el('analysis-access').textContent = inPanel
      ? site?.enabled ? 'Đã bật cho '+site.origin
        : site?.permitted ? 'Đã cấp quyền cho tên miền.'
          : site ? 'Quyền Chrome áp dụng cho mọi cổng của tên miền.' : 'Chọn một trang nguồn.'
      : site?.enabled
      ? 'Đã bật phân tích cho '+site.origin+'.'
      : site?.permitted ? 'Chrome đã cấp quyền cho tên miền này. Bạn có thể bật phân tích cho '+site.origin+'.'
      : site ? 'Chrome sẽ hỏi quyền cho tên miền này, gồm mọi cổng. Lựa chọn phân tích áp dụng cho '+site.origin+'.'
      : 'Chọn một trang nguồn để xem quyền phân tích.';
  }

  async function refresh() {
    const version = ++revision;
    try {
      const result = await send('GET_CAPTURE_WORKSPACE');
      if (signal.aborted || version !== revision) return;
      workspace = result.workspace;
      picking = result.picking && workspace.state === 'ready';
      site = null;
      render();
      if (!busy) status('status', picking ? 'Đang chọn vùng trên trang nguồn.' : workspace.source?.notice || '');
      if (workspace.state !== 'ready') return;
      const {origin} = workspace.source;
      const pattern = hostPatternForOrigin(origin);
      const [permitted, policy] = await Promise.all([
        chrome.permissions.contains({origins:[pattern]}), policies.get(origin)
      ]);
      if (signal.aborted || version !== revision) return;
      site = {origin,pattern,permitted,enabled:permitted && Boolean(policy?.enabled)};
      render();
    } catch (error) {
      if (!signal.aborted && version === revision) {
        status('status', error.message, true);
      }
    }
  }

  function onClick(id, handler) {
    el(id).addEventListener('click', handler, {signal});
  }

  function syncWhenVisible() {
    if (!document.hidden && !busy) void refresh();
  }

  async function capture(type) {
    if (busy || picking || workspace.state !== 'ready') return;
    busy = true;
    render();
    const isPick = type === 'START_PICK';
    status('status', isPick ? 'Đang bật chọn vùng…' : 'Đang ghi giao diện trên trang nguồn…');
    try {
      const result = await send(type,{documentId:workspace.documentId});
      if (signal.aborted) return;
      if (isPick) {
        picking = true;
        status('status',inPanel ? 'Nhấp vùng trên trang · Esc để hủy.'
          : 'Đang chọn vùng. Về trang nguồn để tiếp tục hoặc nhấn Esc trên trang nguồn.');
      } else if (!result.studioOpened) {
        location.hash = '#'+encodeURIComponent(result.id);
      }
    } catch (error) {
      if (!signal.aborted) {
        await refresh();
        status('status',error.message,true);
      }
    } finally {
      busy = false;
      if (!signal.aborted) render();
    }
  }

  onClick('pick',() => void capture('START_PICK'));
  onClick('page',() => void capture('CAPTURE_PAGE'));
  async function cancelPick() {
    if (!inPanel || !picking || busy) return;
    busy = true;
    render();
    try {
      await send('CANCEL_WORKSPACE_PICK');
      busy = false;
      if (!signal.aborted) await refresh();
    } catch(error) {
      busy = false;
      if (!signal.aborted) {
        render();
        status('status',error.message,true);
      }
    }
  }
  onClick('cancel',() => void cancelPick());
  document.addEventListener('keydown',event=>{
    if (!event.defaultPrevented && event.key==='Escape' && inPanel && picking && !busy) {
      event.preventDefault();
      void cancelPick();
    }
  },{signal});
  onClick('return',async () => {
    try { await send('FOCUS_WORKSPACE_SOURCE'); }
    catch (error) {
      await refresh();
      if (!signal.aborted) status('status',error.message,true);
    }
  });

  onClick('analysis-permission',async () => {
    if (busy || picking || !site) return;
    const target = site;
    const selected = workspace;
    const enabled = !target.enabled;
    busy = true;
    render();
    status('analysis-status', enabled && !target.permitted ? 'Đang chờ Chrome xác nhận…' : 'Đang lưu lựa chọn…');
    try {
      if (enabled && !target.permitted && !await chrome.permissions.request({origins:[target.pattern]})) {
        throw new Error('Bạn chưa cấp quyền phân tích. Có thể thử lại khi cần.');
      }
      const {workspace: current} = await send('GET_CAPTURE_WORKSPACE');
      if (signal.aborted || current.documentId !== selected.documentId || current.source?.tabId !== selected.source.tabId) {
        throw new Error('Trang nguồn đã thay đổi. Kiểm tra trang trước khi bật phân tích.');
      }
      await requestAudit('SET_ANALYSIS_SITE',{origin:target.origin,enabled});
      if (!signal.aborted) status('analysis-status',enabled ? 'Đã bật phân tích.' : 'Đã tắt phân tích.');
    } catch (error) {
      if (!signal.aborted) status('analysis-status',error.message,true);
    } finally {
      busy = false;
      if (!signal.aborted) await refresh();
    }
  });

  onClick('scan',async () => {
    if (busy || picking || workspace.state !== 'ready') return;
    busy = true;
    render();
    status('analysis-status','Đang quét trang nguồn…');
    try {
      const selected = workspace;
      const {workspace: current} = await send('GET_CAPTURE_WORKSPACE');
      if (signal.aborted) return;
      if (current.documentId !== selected.documentId) throw new Error('Trang nguồn đã thay đổi. Hãy quét lại.');
      const {tabId} = current.source;
      const {jobId} = await requestAudit('START_PAGE_ANALYSIS',{tabId});
      const deadline = Date.now()+16000;
      while (!signal.aborted && Date.now() < deadline) {
        const {job} = await requestAudit('GET_JOB',{jobId});
        if (signal.aborted) return;
        if (job.state === 'succeeded') {
          location.hash = '#analysis/'+tabId;
          return;
        }
        if (job.error) throw new Error(auditError(job.error.code));
        await new Promise(resolve => setTimeout(resolve,250));
      }
      if (!signal.aborted) throw new Error('Lượt quét chưa hoàn tất. Hãy thử lại.');
    } catch (error) {
      if (!signal.aborted) status('analysis-status',error.message,true);
    } finally {
      busy = false;
      if (!signal.aborted) await refresh();
    }
  });

  function sourceUpdated(tabId, change) {
    if (tabId === workspace.source?.tabId && (change.status || change.url || change.title)) syncWhenVisible();
  }
  function sourceRemoved(tabId) {
    if (tabId === workspace.source?.tabId) syncWhenVisible();
  }
  function sessionChanged(changes, area) {
    if (!busy && area === 'session' && (
      Object.keys(changes).some(key=>key.startsWith('capture-workspace:')) ||
      inPanel && Object.hasOwn(changes,'capture-panel:'+panelWindowId)
    )) void refresh();
  }
  function tabActivated(info) {
    if (info.windowId===panelWindowId) syncWhenVisible();
  }
  document.addEventListener('visibilitychange',syncWhenVisible,{signal});
  window.addEventListener('focus',syncWhenVisible,{signal});
  chrome.tabs.onUpdated.addListener(sourceUpdated);
  chrome.tabs.onRemoved.addListener(sourceRemoved);
  if (inPanel) chrome.tabs.onActivated.addListener(tabActivated);
  chrome.permissions.onAdded.addListener(syncWhenVisible);
  chrome.permissions.onRemoved.addListener(syncWhenVisible);
  chrome.storage.onChanged.addListener(sessionChanged);
  void getCapture().then(record => {
    if (signal.aborted) return;
    el('latest').hidden = !record;
    if (inPanel && record) el('latest').href = '#'+encodeURIComponent(record.id);
  }).catch(()=>{});
  void refresh();
  return () => {
    lifetime.abort();
    chrome.tabs.onUpdated.removeListener(sourceUpdated);
    chrome.tabs.onRemoved.removeListener(sourceRemoved);
    if (inPanel) chrome.tabs.onActivated.removeListener(tabActivated);
    chrome.permissions.onAdded.removeListener(syncWhenVisible);
    chrome.permissions.onRemoved.removeListener(syncWhenVisible);
    chrome.storage.onChanged.removeListener(sessionChanged);
  };
}
