import {canonicalCaptureJSON} from './audit/legacy-capture.js';

export const CHECKLIST=Object.freeze({
  'VIS-01':'Bố cục','VIS-02':'Chữ và kiểu chữ','VIS-03':'Ảnh và tài nguyên',
  'VIS-04':'Khoảng cách','VIS-05':'Chi tiết hiển thị','VIS-06':'Trạng thái'
});
export const ISSUE_CATEGORIES=Object.freeze({
  layout:'Bố cục',typography:'Chữ và kiểu chữ',asset:'Tài nguyên',
  spacing:'Khoảng cách',detail:'Chi tiết',state:'Trạng thái'
});
export const ISSUE_SEVERITIES=Object.freeze({blocker:'Chặn sử dụng',major:'Quan trọng',minor:'Nhỏ'});
export const ISSUE_STATUSES=Object.freeze({open:'Cần sửa',resolved:'Đã kiểm tra bản sửa',accepted:'Chấp nhận chi tiết nhỏ'});
export const CHECK_STATES=Object.freeze({todo:'Chưa kiểm',pass:'Đạt',fail:'Cần sửa','not-applicable':'Không áp dụng'});
const UUID=/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/;
const HASH=/^[a-f0-9]{64}$/;
const exact=(value,keys)=>value&&typeof value==='object'&&!Array.isArray(value)&&
  Object.keys(value).length===keys.length&&keys.every(key=>Object.hasOwn(value,key));
const text=value=>typeof value==='string'&&value.length<=4000;
const uuid=value=>typeof value==='string'&&UUID.test(value);
const hash=value=>typeof value==='string'&&HASH.test(value);
const timestamp=value=>typeof value==='string'&&Number.isFinite(Date.parse(value))&&
  new Date(value).toISOString()===value;
const invalid=message=>{throw new Error(message);};

export const REVIEW_CONFIRMATIONS=Object.freeze(['sectionReviewed','localRunConfirmed','editableCodeConfirmed']);

export function newReviewDraft() {
  return {issues:[],notes:'',checklist:Object.keys(CHECKLIST).map(id=>({id,state:'todo',notes:''}))};
}

export function reviewBounds(pair) {
  if(pair.status!=='comparable')return null;
  const {scaleX,scaleY}=pair.reference.record.screenshot;
  return {
    width:Math.max(pair.reference.size.width,pair.candidate.size.width)/scaleX,
    height:Math.max(pair.reference.size.height,pair.candidate.size.height)/scaleY
  };
}

export function validateReviewRect(rect,bounds) {
  if(!bounds)invalid('Chỉ cặp đủ điều kiện mới có vùng đánh dấu.');
  if(!exact(rect,['x','y','width','height','coordinateSpace'])||rect.coordinateSpace!=='comparison-css'||
      ![rect.x,rect.y,rect.width,rect.height].every(Number.isFinite)||
      rect.x<0||rect.y<0||rect.width<=0||rect.height<=0||
      rect.x+rect.width>bounds.width+1e-6||rect.y+rect.height>bounds.height+1e-6)
    invalid('Vùng đánh dấu phải có kích thước dương và nằm trong ảnh so sánh.');
}

export function mappedReviewRect(start,end,image,bounds,startImage=image) {
  const toCss=(value,offset,visible,total)=>Math.min(total,Math.max(0,(value-offset)/visible*total));
  const x1=toCss(start.x,startImage.left,startImage.width,bounds.width),x2=toCss(end.x,image.left,image.width,bounds.width);
  const y1=toCss(start.y,startImage.top,startImage.height,bounds.height),y2=toCss(end.y,image.top,image.height,bounds.height);
  return {x:Math.min(x1,x2),y:Math.min(y1,y2),width:Math.abs(x2-x1),height:Math.abs(y2-y1),
    coordinateSpace:'comparison-css'};
}

export function validateIssue(issue,bounds) {
  if(!exact(issue,['id','category','severity','status','description','expected','observed','rect','notes'])||
    !uuid(issue.id)||!Object.hasOwn(ISSUE_CATEGORIES,issue.category)||!Object.hasOwn(ISSUE_SEVERITIES,issue.severity)||
    !Object.hasOwn(ISSUE_STATUSES,issue.status)||![issue.description,issue.expected,issue.observed,issue.notes].every(text)||
    !issue.description.trim()||!issue.expected.trim()||!issue.observed.trim())
    invalid('Điền mô tả, kết quả mong muốn và quan sát thực tế cho từng sai khác.');
  if(issue.status==='accepted'&&(issue.severity!=='minor'||!issue.notes.trim()))
    invalid('Chỉ chấp nhận chi tiết nhỏ có ghi lý do.');
  if(issue.rect!==null)validateReviewRect(issue.rect,bounds);
}

export function validateReviewDraft(draft,bounds) {
  if(!exact(draft,['issues','checklist','notes'])||!text(draft.notes)||!Array.isArray(draft.issues)||
    draft.issues.length>100||!Array.isArray(draft.checklist)||draft.checklist.length!==Object.keys(CHECKLIST).length)
    invalid('Báo cáo có dữ liệu ngoài giới hạn.');
  const issueIds=new Set();
  for(const issue of draft.issues) {
    validateIssue(issue,bounds);
    if(issueIds.has(issue.id))invalid('Hai sai khác dùng trùng mã.');
    issueIds.add(issue.id);
  }
  const checkIds=new Set();
  for(const item of draft.checklist) {
    if(!exact(item,['id','state','notes'])||!Object.hasOwn(CHECKLIST,item.id)||checkIds.has(item.id)||
      !Object.hasOwn(CHECK_STATES,item.state)||!text(item.notes)||(item.state==='not-applicable'&&!item.notes.trim()))
      invalid('Mỗi mục không áp dụng cần có ghi chú lý do.');
    checkIds.add(item.id);
  }
}

export function reviewApprovalBlocker(report) {
  if(report.checklist.some(item=>!['pass','not-applicable'].includes(item.state)))
    return 'Hoàn tất các mục còn lại trong checklist giao diện.';
  if(report.issues.some(issue=>issue.status==='open'))
    return 'Kiểm tra và xử lý các sai khác còn mở.';
  return '';
}

export function validateApprovalRequest(reportId,expectedContentHash,confirmation) {
  if(!uuid(reportId)||!hash(expectedContentHash))invalid('Mã phiên bản báo cáo không hợp lệ.');
  if(!exact(confirmation,REVIEW_CONFIRMATIONS)||!REVIEW_CONFIRMATIONS.every(key=>confirmation[key]===true))
    invalid('Xác nhận đã xem toàn vùng, đã chạy bản dựng và có thể sửa mã nguồn.');
}

export function reviewLinks(record) {
  if(!exact(record,['schemaVersion','id','createdAt','contentHash','comparisonId','supersedesReportId',
    'status','issues','checklist','notes','acceptance'])||record.schemaVersion!==1||!uuid(record.id)||
    !uuid(record.comparisonId)||!hash(record.contentHash)||!timestamp(record.createdAt)||
    (record.supersedesReportId!==null&&!uuid(record.supersedesReportId))||record.supersedesReportId===record.id||
    !['draft','needs-changes','accepted'].includes(record.status))
    invalid('Dữ liệu báo cáo không hợp lệ.');
  validateReviewDraft({issues:record.issues,checklist:record.checklist,notes:record.notes},
    {width:Infinity,height:Infinity});
  const {acceptance}=record;
  if(record.status==='accepted') {
    if(!exact(acceptance,['actor','acceptedAt','sourceReportId','sourceReportHash','comparisonHash',
      'localRunConfirmed','editableCodeConfirmed'])||acceptance.actor!=='local-user'||
      acceptance.acceptedAt!==record.createdAt||!uuid(acceptance.sourceReportId)||
      acceptance.sourceReportId!==record.supersedesReportId||!hash(acceptance.sourceReportHash)||
      !hash(acceptance.comparisonHash)||acceptance.localRunConfirmed!==true||
      acceptance.editableCodeConfirmed!==true||reviewApprovalBlocker(record))
      invalid('Dữ liệu xác nhận báo cáo không hợp lệ.');
  } else if(acceptance!==null)invalid('Dữ liệu báo cáo không hợp lệ.');
  return {id:record.id,comparisonId:record.comparisonId,supersedesReportId:record.supersedesReportId};
}

export async function reviewHash(record) {
  const {contentHash,...projection}=record;
  const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(canonicalCaptureJSON(projection)));
  return [...new Uint8Array(digest)].map(byte=>byte.toString(16).padStart(2,'0')).join('');
}

export async function verifyReview(record) {
  reviewLinks(record);
  if(await reviewHash(record)!==record.contentHash)invalid('Mã băm báo cáo sai.');
  return record;
}
