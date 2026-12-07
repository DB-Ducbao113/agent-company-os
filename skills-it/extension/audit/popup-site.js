import {createSitePolicyStore, hostPatternForOrigin, normalizeOrigin} from './site-policy.js';

const originText = document.getElementById('site-origin');
const scopeText = document.getElementById('site-scope');
const stateText = document.getElementById('site-state');
const toggle = document.getElementById('site-toggle');
const policies = createSitePolicyStore();
const unsupported = 'Mở một trang web HTTP hoặc HTTPS để bật phân tích.';
const handoffQuery = await readConfirmation();
const confirming = typeof handoffQuery === 'string';
const fixedTarget = confirming ? readHandoff(handoffQuery) : null;
const unavailable = 'Không đọc được trạng thái. Hãy mở lại Skills IT từ trang nguồn.';
const sourceChanged = 'Tab nguồn đã đổi hoặc đã đóng. Hãy mở lại Skills IT từ trang cần bật.';
let selected = null;
let busy = false;
let revision = 0;

if (confirming) {
  document.title = 'Quyền phân tích · Skills IT';
  document.body.classList.add('site-confirmation');
  document.getElementById('capture-actions').hidden = true;
  document.getElementById('quick-audit').open = true;
  document.getElementById('site-heading').textContent = 'Xác nhận quyền phân tích';
}

function confirmationKey(tabId) { return 'rlSitePermission:' + tabId; }

async function readConfirmation() {
  if (typeof history.state?.sitePermission === 'string') return history.state.sitePermission;
  try {
    const tab = await chrome.tabs.getCurrent();
    if (!Number.isInteger(tab?.id)) return null;
    const key = confirmationKey(tab.id);
    const {[key]: query} = await chrome.storage.session.get(key);
    if (typeof query !== 'string') return null;
    history.replaceState({sitePermission: query}, '');
    await chrome.storage.session.remove(key);
    return query;
  } catch { return null; }
}

function readHandoff(query) {
  const params = new URLSearchParams(query);
  const origin = params.get('origin');
  const tab = params.get('tab');
  const win = params.get('window');
  if (params.size !== 3 || !/^\d{1,10}$/.test(tab ?? '') || !/^\d{1,10}$/.test(win ?? '')) return null;
  try {
    if (normalizeOrigin(origin) !== origin) return null;
  } catch { return null; }
  return {tabId: Number(tab), windowId: Number(win), origin};
}

async function openConfirmation(site) {
  const route = new URLSearchParams({tab: site.tabId, window: site.windowId, origin: site.origin});
  const tab = await chrome.tabs.create({active: false, url: 'about:blank'});
  const key = confirmationKey(tab.id);
  try {
    await chrome.storage.session.set({[key]: route.toString()});
    await chrome.tabs.update(tab.id, {active: true, url: chrome.runtime.getURL('popup.html')});
  } catch (error) {
    await Promise.allSettled([chrome.storage.session.remove(key), chrome.tabs.remove(tab.id)]);
    throw error;
  }
}

async function activeSite() {
  if (confirming && !fixedTarget) return null;
  let tab;
  if (confirming) {
    try { tab = await chrome.tabs.get(fixedTarget.tabId); } catch { return null; }
  } else {
    [tab] = await chrome.tabs.query({active: true, currentWindow: true});
  }
  if (!Number.isInteger(tab?.id) || !Number.isInteger(tab.windowId) || typeof tab.url !== 'string') return null;
  let origin;
  try { origin = normalizeOrigin(tab.url); } catch { return null; }
  const site = {tabId: tab.id, windowId: tab.windowId, origin, pattern: hostPatternForOrigin(origin)};
  return !confirming || sameSite(site, fixedTarget) ? site : null;
}

function render(site, message, kind = '') {
  selected = site;
  originText.hidden = scopeText.hidden = !site;
  originText.textContent = site?.origin ?? '';
  scopeText.textContent = site
    ? 'Quyền Chrome áp dụng cho mọi cổng của tên miền này. Tùy chọn chỉ áp dụng cho địa chỉ trên. Tự quét chưa khả dụng.'
    : '';
  stateText.textContent = message;
  stateText.dataset.kind = kind;
  toggle.textContent = site?.enabled ? 'Tắt cho trang này' :
    confirming && !site?.permitted ? 'Cấp quyền và bật' : 'Bật cho trang này';
  toggle.disabled = !site;
  toggle.setAttribute('aria-disabled', String(busy || !site));
}

function currentStatus(site) {
  if (site.enabled) return site.permitted ? 'Đã bật · Chrome đã cấp quyền' : 'Đã bật · quyền Chrome đã mất';
  return site.permitted ? 'Đang tắt · Chrome đã cấp quyền' : 'Đang tắt · chưa có quyền Chrome';
}

function sameSite(left, right) {
  return Boolean(left && right && left.tabId === right.tabId && left.windowId === right.windowId &&
    left.origin === right.origin);
}

async function refresh() {
  const version = ++revision;
  try {
    const active = await activeSite();
    if (version !== revision) return null;
    if (!active) { render(null, confirming ? sourceChanged : unsupported); return null; }
    const [policy, permitted] = await Promise.all([
      policies.get(active.origin), chrome.permissions.contains({origins: [active.pattern]})
    ]);
    if (version !== revision) return null;
    const site = {...active, enabled: policy?.enabled === true, permitted: permitted === true};
    render(site, currentStatus(site));
    return site;
  } catch {
    if (version === revision) render(null, unavailable, 'error');
    return null;
  }
}

async function commitSite(origin, enabled) {
  const requestId = crypto.randomUUID();
  const send = (type, payload, id) => chrome.runtime.sendMessage({protocolVersion: 1, requestId: id, type, payload});
  let response;
  try { response = await send('SET_ANALYSIS_SITE', {origin, enabled}, requestId); } catch {}
  if (response?.requestId === requestId) {
    if (response.ok === true && response.data?.origin === origin && response.data?.enabled === enabled) return true;
    if (response.ok === false) return false;
  }
  const lookupId = crypto.randomUUID();
  try {
    const lookup = await send('GET_JOB', {requestId}, lookupId);
    const receipt = lookup.data?.receipt;
    return lookup.ok === true && lookup.requestId === lookupId && lookup.data?.kind === 'receipt' &&
      receipt?.requestId === requestId && receipt.type === 'SET_ANALYSIS_SITE' && receipt.state === 'succeeded' &&
      receipt.result?.kind === 'site-policy' && receipt.result.origin === origin && receipt.result.enabled === enabled;
  } catch { return false; }
}

toggle.addEventListener('click', async () => {
  if (busy || !selected) return;
  const target = selected;
  const enabled = !target.enabled;
  if (enabled && !target.permitted && !confirming) {
    busy = true;
    render(target, 'Đang mở tab xác nhận quyền…');
    try {
      await openConfirmation(target);
    } catch {
      busy = false;
      render(target, 'Không mở được tab xác nhận. Hãy thử lại.', 'error');
    }
    return;
  }
  const binding = ++revision;
  busy = true;
  render(target, enabled && !target.permitted ? 'Đang chờ Chrome xác nhận…' : 'Đang lưu lựa chọn…');
  let feedback = '';
  try {
    // This call must run in the original click, before any awaited work.
    const granted = !enabled || target.permitted || await chrome.permissions.request({origins: [target.pattern]});
    if (!granted) feedback = 'Chrome chưa cấp quyền. Bạn có thể thử lại.';
    else if (!sameSite(await activeSite(), target) || binding !== revision) {
      feedback = 'Tab đã đổi. Hãy kiểm tra địa chỉ rồi chọn lại.';
    } else {
      const confirmed = await commitSite(target.origin, enabled);
      if (!confirmed) feedback = 'Chưa xác nhận được thay đổi. Hãy kiểm tra trạng thái rồi thử lại.';
    }
  } catch {
    feedback = 'Không hoàn tất được thao tác. Hãy thử lại từ popup.';
  } finally {
    const readRevision = revision + 1;
    const site = await refresh();
    busy = false;
    if (revision !== readRevision) {
      invalidate();
      return;
    }
    toggle.setAttribute('aria-disabled', String(!selected));
    if (sameSite(site, target) && feedback) render(site, `${currentStatus(site)}. ${feedback}`, 'error');
    else if (sameSite(site, target) && (site.enabled !== enabled || (enabled && !site.permitted))) {
      render(site, `${currentStatus(site)}. Hãy kiểm tra lại quyền và thử lại.`, 'error');
    }
  }
});

function invalidate() {
  revision++;
  if (!busy) {
    render(null, 'Đang kiểm tra tab hiện tại…');
    void refresh();
  }
}
if (!confirming) chrome.tabs.onActivated.addListener(invalidate);
chrome.tabs.onUpdated.addListener((tabId, change) => {
  if (tabId === (fixedTarget?.tabId ?? selected?.tabId) && (change.url || change.status === 'loading')) invalidate();
  else if (!confirming && !busy && !selected && change.status === 'complete') void refresh();
});
chrome.tabs.onRemoved.addListener(tabId => {
  if (tabId === (fixedTarget?.tabId ?? selected?.tabId)) invalidate();
});
function refreshPolicy() { if (!busy) invalidate(); }
chrome.permissions.onAdded.addListener(refreshPolicy);
chrome.permissions.onRemoved.addListener(refreshPolicy);
chrome.storage.onChanged.addListener((changes, area) => {
  if (area === 'local' && 'analysisSitePolicies' in changes) refreshPolicy();
});
void refresh();
