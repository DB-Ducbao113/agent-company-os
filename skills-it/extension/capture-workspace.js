import {normalizeOrigin} from './audit/site-policy.js';

const studioUrl = () => chrome.runtime.getURL('studio.html');
const workspaceKey = tabId => 'capture-workspace:' + tabId;
const panelKey = windowId => 'capture-panel:' + windowId;
const isStudio = tab => tab?.url?.split('#')[0] === studioUrl();
const noSource = 'Mở trang muốn chụp rồi bấm Skills IT → Mở Studio.';
const noPanelSource = 'Bấm Skills IT trên thanh công cụ khi đang ở trang muốn chụp.';

function tabOrigin(tab) {
  try { return normalizeOrigin(tab?.url); } catch { return null; }
}

async function readSource(studioId) {
  const key = workspaceKey(studioId);
  return (await chrome.storage.session.get(key))[key] ?? null;
}

async function readPanel(windowId) {
  const key = panelKey(windowId);
  return (await chrome.storage.session.get(key))[key] ?? null;
}

export async function bindCapturePanel(tab) {
  const origin = tabOrigin(tab);
  const source = origin ? {tabId:tab.id,windowId:tab.windowId,origin,title:tab.title?.slice(0,240) ?? ''} : null;
  await chrome.storage.session.set({[panelKey(tab.windowId)]:{source,route:'#setup'}});
}

export async function captureDestination(sender, windowId) {
  if (sender.tab?.id && sender.url.split('#')[0] === studioUrl()) {
    return {id:sender.tab.id,windowId:sender.tab.windowId};
  }
  const panelUrl=studioUrl()+'?panel';
  if (sender.tab || !Number.isInteger(windowId) || windowId < 0 || sender.url.split('#')[0] !== panelUrl)
    return null;
  // A side-panel sender can omit the document ID and window ID. Its window is read by the panel UI.
  const filter={contextTypes:['SIDE_PANEL']};
  if(sender.documentId)filter.documentIds=[sender.documentId];
  const contexts=await chrome.runtime.getContexts(filter);
  if(!contexts.some(context=>context.documentUrl?.split('#')[0]===panelUrl &&
    (context.windowId<0 || context.windowId===windowId)))return null;
  return {id:panelKey(windowId),windowId,panel:true};
}

async function workspaceSource(studio) {
  return studio.panel ? (await readPanel(studio.windowId))?.source : readSource(studio.id);
}

export async function openCaptureWorkspace(tabId, windowId) {
  if (!Number.isInteger(tabId) || !Number.isInteger(windowId)) throw new Error(noSource);
  const active = await chrome.tabs.get(tabId).catch(() => null);
  if (!active?.active || active.windowId !== windowId) throw new Error(noSource);
  const studioTabs = (await chrome.tabs.query({windowId:active.windowId})).filter(isStudio);
  let studio = isStudio(active) ? active : null;
  for (const tab of studioTabs) {
    if (studio) break;
    if (await readSource(tab.id)) studio = tab;
  }
  studio ??= studioTabs[0] ?? await chrome.tabs.create({windowId:active.windowId,active:false,url:studioUrl()+'#setup'});
  const origin = tabOrigin(active);
  if (origin) {
    await chrome.storage.session.set({
      [workspaceKey(studio.id)]: {tabId:active.id,windowId:active.windowId,origin,title:active.title?.slice(0,240) ?? ''}
    });
  }
  await chrome.tabs.update(studio.id, {active:true,url:studioUrl()+'#setup'});
  return {ok:true};
}

export async function captureWorkspaceState(studio) {
  const source = await workspaceSource(studio);
  if (!source) return {state:'empty'};
  const tab = await chrome.tabs.get(source.tabId).catch(() => null);
  if (!tab || tab.windowId !== studio.windowId || tab.windowId !== source.windowId) return {state:'closed', source};
  if (studio.panel && !tab.active) return {state:'inactive',source};
  if (!tab.url || tabOrigin(tab) !== source.origin) return {state:'changed', source};
  if (tab.status === 'loading' || tab.pendingUrl) return {state:'loading', source};
  const [entry] = await chrome.scripting.executeScript({
    target:{tabId:tab.id},func:()=>location.origin
  }).catch(() => []);
  if (entry?.frameId !== 0 || !entry.documentId || entry.result !== source.origin) return {state:'blocked', source};
  return {state:'ready',source:{...source,title:tab.title?.slice(0,240) || source.title},documentId:entry.documentId};
}

export async function focusWorkspaceSource(studio) {
  if (studio.panel) throw new Error(noPanelSource);
  const source = await readSource(studio.id);
  if (!source || studio.windowId !== source.windowId) throw new Error(noSource);
  const tab = await chrome.tabs.get(source.tabId).catch(() => null);
  if (!tab || tab.windowId !== studio.windowId) throw new Error(noSource);
  await chrome.tabs.update(tab.id, {active:true});
  return {ok:true};
}

export async function activateWorkspaceCapture(studio, expectedDocumentId) {
  const current = await captureWorkspaceState(studio);
  if (current.state !== 'ready' || current.documentId !== expectedDocumentId) {
    throw new Error('Trang nguồn đã thay đổi hoặc chưa có quyền. Hãy kiểm tra lại trang nguồn.');
  }
  const tab = studio.panel ? await chrome.tabs.get(current.source.tabId) : await chrome.tabs.update(current.source.tabId, {active:true});
  if (!tab.active || tab.windowId !== studio.windowId || tabOrigin(tab) !== current.source.origin)
    throw new Error(studio.panel ? noPanelSource : noSource);
  if (current.source.notice) {
    const {notice,...source} = current.source;
    if (studio.panel) {
      const panel = await readPanel(studio.windowId);
      if (panel?.source?.tabId === tab.id && panel.source.origin === source.origin)
        await chrome.storage.session.set({[panelKey(studio.windowId)]:{...panel,source}});
    } else await chrome.storage.session.set({[workspaceKey(studio.id)]:source});
  }
  return {tab,documentId:current.documentId};
}

export async function returnToCaptureWorkspace(destination, sourceTabId, hash, notice) {
  if (destination.panel) {
    const panel = await readPanel(destination.windowId);
    if (panel?.source?.tabId !== sourceTabId) return false;
    const {notice:previousNotice,...source} = panel.source;
    if (notice) source.notice = notice;
    await chrome.storage.session.set({[panelKey(destination.windowId)]:{source,route:hash}});
    return true;
  }
  const studio = await chrome.tabs.get(destination.id).catch(() => null);
  if (!isStudio(studio) || studio.windowId !== destination.windowId) return false;
  const source = await readSource(studio.id);
  if (source?.tabId !== sourceTabId) return false;
  if (notice) await chrome.storage.session.set({[workspaceKey(studio.id)]: {...source,notice}});
  const [active] = await chrome.tabs.query({active:true,windowId:studio.windowId});
  const activeInFlow = active?.id === sourceTabId || active?.id === studio.id;
  await chrome.tabs.update(studio.id, {active:activeInFlow,url:studioUrl()+hash});
  return true;
}

chrome.tabs.onRemoved.addListener(tabId => {
  void chrome.storage.session.remove(workspaceKey(tabId)).catch(() => {});
});
chrome.windows.onRemoved.addListener(windowId => {
  void chrome.storage.session.remove(panelKey(windowId)).catch(() => {});
});
