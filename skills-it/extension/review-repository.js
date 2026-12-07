import {database} from './db.js';
import {loadComparison} from './comparison-repository.js';
import {sourceTransaction,SourceRetentionError} from './audit/source-retention.js';
import {reviewApprovalBlocker,reviewBounds,reviewHash,reviewLinks,validateApprovalRequest,validateReviewDraft,
  verifyReview} from './review-record.js';

const reviewContent=({issues,checklist,notes})=>({issues,checklist,notes});

async function readReviews(requestFor) {
  const db=await database();
  try {
    return await new Promise((resolve,reject)=>{
      const tx=db.transaction('reviews','readonly');
      const request=requestFor(tx.objectStore('reviews'));
      tx.oncomplete=()=>resolve(request.result);
      tx.onabort=()=>reject(tx.error||new Error('Không đọc được báo cáo.'));
    });
  } finally {db.close();}
}

export async function listReviews(comparisonId) {
  const reviews=await readReviews(store=>store.index('comparisonId').getAll(comparisonId));
  const known=reviews.filter(review=>{
    try {reviewLinks(review);return true;} catch {return false;}
  });
  return known.sort((left,right)=>right.createdAt.localeCompare(left.createdAt)||right.id.localeCompare(left.id));
}

export async function loadReview(id) {
  const review=await readReviews(store=>store.get(id));
  if(!review)throw new Error('Không tìm thấy báo cáo đã lưu.');
  return verifyReview(review);
}

export async function saveReview(comparisonId,input,supersedesReportId=null) {
  const draft=structuredClone(input);
  const pair=await loadComparison(comparisonId);
  if(pair.status==='invalid')throw new Error('Ảnh nguồn đã hỏng hoặc bị thiếu. Hãy kiểm tra lại cặp.');
  validateReviewDraft(draft,reviewBounds(pair));
  const parent=supersedesReportId?await loadReview(supersedesReportId):null;
  if(parent&&parent.comparisonId!==comparisonId)throw new Error('Báo cáo trước thuộc cặp ảnh khác.');
  const status=draft.issues.some(issue=>issue.status==='open')||draft.checklist.some(item=>item.state==='fail')
    ?'needs-changes':'draft';
  const record={schemaVersion:1,id:crypto.randomUUID(),createdAt:new Date().toISOString(),
    comparisonId,supersedesReportId,status,...draft,acceptance:null};
  return commitReview(pair,record,parent);
}

export async function acceptReview(reportId,expectedContentHash,confirmation) {
  validateApprovalRequest(reportId,expectedContentHash,confirmation);
  const source=await loadReview(reportId);
  if(source.contentHash!==expectedContentHash)throw new Error('Phiên bản báo cáo đã thay đổi. Hãy mở lại báo cáo.');
  if(source.status==='accepted')throw new Error('Phiên bản này đã được duyệt.');
  const pair=await loadComparison(source.comparisonId);
  if(pair.status!=='comparable')throw new Error('Cặp ảnh không còn đủ điều kiện duyệt. Hãy kiểm tra lại ảnh nguồn.');
  const content=reviewContent(source);
  validateReviewDraft(content,reviewBounds(pair));
  const blocker=reviewApprovalBlocker(content);
  if(blocker)throw new Error(blocker);
  const createdAt=new Date().toISOString();
  return commitReview(pair,{
    schemaVersion:1,id:crypto.randomUUID(),createdAt,comparisonId:source.comparisonId,
    supersedesReportId:source.id,status:'accepted',...content,
    acceptance:{actor:'local-user',acceptedAt:createdAt,sourceReportId:source.id,sourceReportHash:source.contentHash,
      comparisonHash:pair.comparison.contentHash,localRunConfirmed:true,editableCodeConfirmed:true}
  },source);
}

async function commitReview(pair,record,parent) {
  const {comparisonId,acceptance}=record;
  record.contentHash=await reviewHash(record);
  reviewLinks(record);
  const db=await database();
  try {
    const saved=await sourceTransaction(db,({tx,receive,done,stop})=>{
      const store=tx.objectStore('reviews');
      const missing=()=>stop(new SourceRetentionError('AUDIT_REF_MISSING'));
      function add() {
        store.add(record);
        done(record);
      }
      function commit() {
        if(!acceptance){add();return;}
        receive(store.index('comparisonId').getAll(comparisonId),rows=>{
          const existing=rows.find(row=>row.acceptance?.sourceReportHash===acceptance.sourceReportHash&&
            row.acceptance.sourceReportId===parent.id&&row.acceptance.comparisonHash===acceptance.comparisonHash);
          if(existing)done(existing);
          else add();
        });
      }
      function checkedSources() {
        if(!acceptance){commit();return;}
        // loadComparison has verified the content-addressed PNGs. The write lock
        // keeps their immutable entries and capture refs present until commit.
        let pending=4;
        const ready=()=>{if(--pending===0)commit();};
        for(const {ref,record:source,png} of [pair.reference,pair.candidate]) {
          receive(tx.objectStore('captures').get(ref.captureId),live=>{
            if(live?.contentHash!==ref.contentHash)return missing();
            ready();
          });
          receive(tx.objectStore('resources').get(source.screenshot.resourceId),live=>{
            if(live?.mime!=='image/png'||live.bytes!==png.size||live.blob?.size!==png.size)return missing();
            ready();
          });
        }
      }
      receive(tx.objectStore('comparisons').get(comparisonId),current=>{
        if(current?.contentHash!==pair.comparison.contentHash){missing();return;}
        if(!parent){checkedSources();return;}
        receive(store.get(parent.id),previous=>{
          if(previous?.contentHash!==parent.contentHash){missing();return;}
          checkedSources();
        });
      });
    });
    return saved===record?saved:await verifyReview(saved);
  } catch(error) {
    if(error.code==='AUDIT_REF_MISSING')throw new Error('Cặp ảnh hoặc báo cáo trước đã thay đổi. Hãy mở lại cặp.');
    throw error;
  } finally {db.close();}
}
