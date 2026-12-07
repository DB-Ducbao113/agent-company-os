import {auditError, requestAudit} from './audit-ui.js';

const buttons=[...document.querySelectorAll('#open-workspace, #pick, #page, #latest')];
const status=document.getElementById('status');
function setBusy(busy,message,isError=false){buttons.forEach(b=>b.disabled=busy);status.textContent=message;status.className=`status${isError?' error':busy?' working':''}`;}
async function run(type,message,close=false){
  setBusy(true,message);
  try{
    const target={type};
    if(type==='OPEN_CAPTURE_WORKSPACE'){
      const [tab]=await chrome.tabs.query({active:true,currentWindow:true});
      target.tabId=tab?.id;
      target.windowId=tab?.windowId;
    }
    const result=await chrome.runtime.sendMessage(target);
    if(!result?.ok)throw new Error(result?.error||'Không thực hiện được thao tác. Hãy mở một trang web thông thường rồi thử lại.');
    if(close){window.close();return;}
    setBusy(false,type==='OPEN_STUDIO'?'Đã mở bản chụp.':'Đã ghi lại giao diện. Mở bản chụp để kiểm tra và xuất.');
  }catch(error){setBusy(false,error.message||String(error),true);}
}
const openWorkspace=document.getElementById('open-workspace');
openWorkspace.addEventListener('click',()=>run('OPEN_CAPTURE_WORKSPACE','Đang mở Studio…',true));
openWorkspace.disabled=false;
document.getElementById('pick').addEventListener('click',()=>run('START_PICK','Đang bật chế độ chọn…',true));
document.getElementById('page').addEventListener('click',()=>run('CAPTURE_PAGE','Đang chờ trang ổn định và ghi lại giao diện…'));
document.getElementById('latest').addEventListener('click',()=>run('OPEN_STUDIO','Đang mở bản chụp…'));

const scan = document.getElementById('audit-scan');
const openAnalysis = document.getElementById('audit-open');
async function activeSource() {
  const [tab] = await chrome.tabs.query({active:true, currentWindow:true});
  return tab && /^https?:/.test(tab.url ?? '') ? tab.id : null;
}
scan.addEventListener('click', async () => {
  scan.disabled = openAnalysis.disabled = true;
  try {
    const id = await activeSource();
    if (id === null) throw new Error('Mở một trang web để quét.');
    const {jobId} = await requestAudit('START_PAGE_ANALYSIS', {tabId:id});
    const line = document.getElementById('status');
    line.textContent = 'Đang quét trang…';
    line.className = 'status working';
    const deadline = Date.now() + 16000;
    while (Date.now() < deadline) {
      const {job} = await requestAudit('GET_JOB', {jobId});
      if (job.state === 'succeeded') {
        line.textContent = 'Đã quét xong. Chọn Xem phân tích để xem kết quả.';
        line.className = 'status';
        return;
      }
      if (job.error) throw new Error(auditError(job.error.code));
      await new Promise(resolve => setTimeout(resolve, 200));
    }
    throw new Error('Lượt quét chưa hoàn tất. Mở lại phân tích để kiểm tra.');
  } catch (error) {
    const line = document.getElementById('status');
    line.textContent = error.message;
    line.className = 'status error';
  } finally { scan.disabled = openAnalysis.disabled = false; }
});
openAnalysis.addEventListener('click', async () => {
  const id = await activeSource();
  await chrome.tabs.create({url:chrome.runtime.getURL('studio.html#analysis' + (id === null ? '' : '/' + id))});
});
const captureMarker = document.getElementById('observation-image-marker');
async function currentObservation() {
  const tabId = await activeSource();
  return tabId === null ? null : (await requestAudit('GET_ACTIVE_OBSERVATION',{tabId})).jobId;
}
void currentObservation().then(jobId => { captureMarker.hidden = !jobId; }).catch(() => {});
captureMarker.addEventListener('click', async () => {
  captureMarker.disabled = true;
  const line = document.getElementById('status');
  try {
    const jobId = await currentObservation();
    if (!jobId) throw new Error('Phiên quan sát đã kết thúc.');
    const result = await requestAudit('MARK_OBSERVATION_CHECKPOINT',{
      jobId,label:'Mốc ảnh ' + new Date().toLocaleTimeString('vi-VN'),image:true
    });
    line.textContent = result.resourceId ? 'Đã giữ mốc và ảnh cắt.' : 'Đã giữ mốc chữ. Xem giới hạn ảnh trong Studio.';
    line.className = 'status';
  } catch (error) {
    line.textContent = error.message;
    line.className = 'status error';
  } finally { captureMarker.disabled = false; }
});
