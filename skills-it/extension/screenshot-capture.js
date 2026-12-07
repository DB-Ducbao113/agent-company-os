const MIN_SCREENSHOT_INTERVAL_MS = 560;
const LAST_START = 'capture-v2:last-screenshot-at';
let lastStart = -Infinity;
let queue = Promise.resolve();

export function captureVisiblePng(chromeApi,windowId,checkSource) {
  const work = queue.then(async () => {
    const session=chromeApi.storage?.session;
    const saved=session?(await session.get(LAST_START))[LAST_START]:null;
    const elapsed=Math.min(performance.now()-lastStart,
      Number.isFinite(saved)?Math.max(0,Date.now()-saved):Infinity);
    const pause = MIN_SCREENSHOT_INTERVAL_MS - elapsed;
    if (pause > 0) await new Promise(resolve => setTimeout(resolve,pause));
    await checkSource();
    if(session)await session.set({[LAST_START]:Date.now()});
    lastStart = performance.now();
    return chromeApi.tabs.captureVisibleTab(windowId,{format:'png'});
  });
  queue = work.catch(() => {});
  return work;
}
