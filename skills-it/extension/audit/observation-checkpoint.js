import {prepareCheckpointPng} from './resource-repository.js';
import {captureVisiblePng} from '../screenshot-capture.js';
import {captureEnvironment} from '../capture-control.js';

const IMAGE_LIMIT = 8 * 1024 * 1024;

function sameGeometry(before, after) {
  return after && ['rect','viewport'].every(group => Object.keys(before[group]).every(key =>
    Math.abs(before[group][key] - after[group][key]) < .6));
}

function error(code) {
  return Object.assign(new Error(code), {code});
}

async function crop(dataUrl, geometry) {
  if (typeof dataUrl !== 'string' || !dataUrl.startsWith('data:image/png;base64,')) throw error('SCREENSHOT_UNAVAILABLE');
  const bitmap = await createImageBitmap(await (await fetch(dataUrl)).blob());
  try {
    const {rect,viewport} = geometry;
    const x = Math.max(0,rect.x), y = Math.max(0,rect.y);
    const width = Math.min(viewport.width,rect.x + rect.width) - x;
    const height = Math.min(viewport.height,rect.y + rect.height) - y;
    if (width < 1 || height < 1) throw error('TARGET_OUTSIDE_VIEWPORT');
    const scaleX = bitmap.width / viewport.width, scaleY = bitmap.height / viewport.height;
    const output = new OffscreenCanvas(Math.max(1,Math.round(width*scaleX)),Math.max(1,Math.round(height*scaleY)));
    output.getContext('2d').drawImage(bitmap,Math.round(x*scaleX),Math.round(y*scaleY),output.width,output.height,
      0,0,output.width,output.height);
    return {blob:await output.convertToBlob({type:'image/png'}),
      cropCss:{x,y,width,height}, scale:{x:scaleX,y:scaleY},
      clipped:width < rect.width-.5 || height < rect.height-.5};
  } finally { bitmap.close(); }
}

export async function createCheckpoint(chromeApi, sourceGuard, row, {id,label,wantsImage}) {
  const {jobId,binding,targets,durationMs} = row.admission;
  const {tabId,windowId,documentId,expectedOrigin} = binding;
  const source = {tabId,windowId,documentId,expectedOrigin};
  const probe = () => chromeApi.tabs.sendMessage(tabId,{
    type:'RL_OBSERVATION_PROBE_V1',jobId,nodeKey:targets[0]
  },{documentId});
  const before = await probe().catch(() => null);
  const geometry = before?.geometry ?? null;
  const checkpoint = {
    id,label,requestedAtMs:before?.atMs ?? Math.min(durationMs,Math.max(0,Date.now()-Date.parse(row.startedAt))),
    sampleAtMs:before?.sampleAtMs ?? null,screenshotAtMs:null,resourceId:null,geometry,
    coverage:{status:'partial'}, conditions:{
      requestClock:before ? 'source-monotonic' : 'worker-wall-estimate',
      imageRequested:wantsImage,pngBytes:0,screenshotTiming:null
    }, mediaTime:before?.mediaTime ?? null,animationPhase:before?.animationPhase ?? null,limitations:[]
  };
  if (!geometry) checkpoint.limitations.push('MARKER_GEOMETRY_UNAVAILABLE');
  if (!wantsImage || !geometry) return {checkpoint,resource:null};

  const images = (row.checkpoints ?? []).filter(item => item.resourceId);
  const budget = IMAGE_LIMIT - images.reduce((sum,item) => sum + item.conditions.pngBytes,0);
  if (images.length >= 3 || budget <= 0) {
    checkpoint.limitations.push('IMAGE_LIMIT');
    return {checkpoint,resource:null};
  }
  if (checkpoint.requestedAtMs - (images.at(-1)?.screenshotAtMs ?? -Infinity) < 1000) {
    checkpoint.limitations.push('IMAGE_RATE_LIMIT');
    return {checkpoint,resource:null};
  }

  let tabChanged = false;
  const activation = change => { if (change.windowId === windowId && change.tabId !== tabId) tabChanged = true; };
  const navigation = (changedTab,change) => {
    if (changedTab === tabId && change.status === 'loading') tabChanged = true;
  };
  const activeTab = async () => (await chromeApi.tabs.query({windowId,active:true}))[0]?.id === tabId;
  chromeApi.tabs.onActivated.addListener(activation);
  chromeApi.tabs.onUpdated.addListener(navigation);
  try {
    let zoomBefore;
    const screenshot = await captureVisiblePng(chromeApi,windowId,async () => {
      if (!await activeTab()) throw error('SOURCE_TAB_INACTIVE');
      await sourceGuard.assertBinding(source);
      if (tabChanged) throw error('SOURCE_TAB_CHANGED');
      zoomBefore = await chromeApi.tabs.getZoom(tabId).catch(() => null);
    });
    if (!await activeTab() || tabChanged) throw error('SOURCE_TAB_CHANGED');
    await sourceGuard.assertBinding(source);
    const after = await probe();
    const zoomAfter = await chromeApi.tabs.getZoom(tabId).catch(() => null);
    if (!Number.isFinite(after?.atMs) || after.atMs < checkpoint.sampleAtMs || !after.geometry || tabChanged) {
      throw error('CAPTURE_TIME_UNAVAILABLE');
    }
    if (!sameGeometry(geometry,after.geometry)) checkpoint.limitations.push('GEOMETRY_MOVED');
    if (zoomBefore !== zoomAfter ||
        Object.keys(before.preferences).some(key => before.preferences[key] !== after.preferences[key]))
      checkpoint.limitations.push('ENVIRONMENT_CHANGED');
    if (checkpoint.mediaTime !== (after.mediaTime ?? null) ||
        JSON.stringify(checkpoint.animationPhase) !== JSON.stringify(after.animationPhase ?? null)) {
      checkpoint.limitations.push('PHASE_CHANGED');
    }
    const png = await crop(screenshot,geometry);
    if (png.blob.size > budget) throw error('IMAGE_LIMIT');
    const resource = await prepareCheckpointPng(png.blob);
    if (png.clipped) checkpoint.limitations.push('TARGET_PARTIALLY_VISIBLE');
    checkpoint.geometry = {...geometry,cropCss:png.cropCss,scale:png.scale};
    checkpoint.screenshotAtMs = after.atMs;
    checkpoint.resourceId = resource.id;
    checkpoint.conditions.pngBytes = resource.bytes;
    checkpoint.conditions.screenshotTiming = 'completion-upper-bound';
    checkpoint.conditions.environment = await captureEnvironment(before.preferences,zoomBefore);
    checkpoint.coverage.status = checkpoint.limitations.length ? 'partial' : 'complete';
    return {checkpoint,resource};
  } catch (failure) {
    checkpoint.limitations.push(['SOURCE_TAB_INACTIVE','SOURCE_TAB_CHANGED','TARGET_OUTSIDE_VIEWPORT',
      'CAPTURE_TIME_UNAVAILABLE','IMAGE_LIMIT'].includes(failure.code) ? failure.code : 'SCREENSHOT_UNAVAILABLE');
    return {checkpoint,resource:null};
  } finally {
    chromeApi.tabs.onActivated.removeListener(activation);
    chromeApi.tabs.onUpdated.removeListener(navigation);
  }
}
