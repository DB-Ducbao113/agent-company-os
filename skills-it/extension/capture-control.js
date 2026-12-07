const SESSION_ID='capture-v2:renderer';
const SOURCE_MAP='capture-v2:sources';
const LEASE='capture-v2:lease';
const browserFamilies=[['Microsoft Edge','edge'],['Google Chrome','chrome'],['Chromium','chromium']];
const platforms={win:'windows',mac:'macos',linux:'linux',cros:'chromeos'};
let rendererIdPromise;
let sourceUpdates=Promise.resolve();

function rendererId() {
  if(!rendererIdPromise)rendererIdPromise=(async()=>{
    const saved=(await chrome.storage.session.get(SESSION_ID))[SESSION_ID];
    if(saved)return saved;
    const id=crypto.randomUUID();
    await chrome.storage.session.set({[SESSION_ID]:id});
    return id;
  })().catch(error=>{rendererIdPromise=null;throw error;});
  return rendererIdPromise;
}

export async function captureEnvironment(preferences,zoomFactor) {
  const brands=navigator.userAgentData?.brands||[];
  const brand=browserFamilies.find(([name])=>brands.some(entry=>entry.brand===name));
  const browserMajor=brand?Number(brands.find(entry=>entry.brand===brand[0]).version.split('.')[0]):null;
  const platform=await chrome.runtime.getPlatformInfo().catch(()=>null);
  return {
    browserFamily:brand?.[1]??null,
    browserMajor:Number.isSafeInteger(browserMajor)&&browserMajor>0?browserMajor:null,
    osFamily:platforms[platform?.os]??null,
    rendererSessionId:await rendererId(),
    zoomFactor:Number.isFinite(zoomFactor)&&zoomFactor>0?zoomFactor:null,
    ...preferences
  };
}

export async function startCaptureLease(tab,documentId) {
  const lease={id:crypto.randomUUID(),tabId:tab.id,windowId:tab.windowId,documentId,expiresAt:Date.now()+30000};
  // A new worker cannot resume a content observation owned by its predecessor.
  await chrome.storage.session.set({[LEASE]:lease});
  let active=true;
  function assertActive() {
    if(!active||Date.now()>=lease.expiresAt)throw new Error('Phiên chụp đã hết hạn. Hãy chụp lại.');
  }
  return {
    assertActive,
    async confirm() {
      const current=(await chrome.storage.session.get(LEASE))[LEASE];
      if(current?.id!==lease.id)active=false;
      assertActive();
    },
    async release() {
      active=false;
      await chrome.storage.session.remove(LEASE).catch(()=>{});
    }
  };
}

export function rememberCaptureSource(id,binding) {
  const update=sourceUpdates.then(async()=>{
    const sources=(await chrome.storage.session.get(SOURCE_MAP))[SOURCE_MAP]||{};
    sources[id]=binding;
    for(const key of Object.keys(sources).slice(0,-25))delete sources[key];
    await chrome.storage.session.set({[SOURCE_MAP]:sources});
  });
  sourceUpdates=update.catch(()=>{});
  return update;
}

export async function getCaptureSource(id) {
  return (await chrome.storage.session.get(SOURCE_MAP))[SOURCE_MAP]?.[id]??null;
}
