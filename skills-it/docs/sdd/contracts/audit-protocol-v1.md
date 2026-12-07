# Hợp đồng audit protocol v1 — profile A1

| Thuộc tính | Giá trị |
|---|---|
| Phiên bản | 0.9, 2026-11-27 |
| Nguồn sở hữu | [SDD 03](../03-architecture-and-permissions.md), [SDD 04](../04-data-and-storage.md) |
| Trạng thái | Hợp đồng nền A1 và phụ lục rollout cho route mới |
| Phạm vi | A1-PROTO-001: audit boundary, jobs/receipts, authorization, generation và phục hồi |
| Phụ thuộc | A1-DATA-001, A1-DATA-002; SitePolicy chuẩn hóa origin từ A1-SITE-001 |

## 1. Phạm vi rollout

Chỉ nâng audit protocol ở A1. Các route capture flat của prototype được giữ riêng để tránh phá luồng hiện có; việc chuyển picker/COMPLETE_CAPTURE sang token và job mới là công việc nền M còn mở. PASS A1-PROTO-001 không là PASS toàn chương 03 hoặc xác nhận legacy capture đã có token.

Dispatcher bắt audit trước legacy nếu object có own property protocolVersion HOẶC type thuộc tập audit khai báo bên dưới. Audit validation/authorization thất bại luôn trả audit error, không fallback vào flat handler. Content sender không được gọi admin UI qua alias legacy. Flat COMPLETE_CAPTURE hiện có là ngoại lệ rollout được ghi nợ nền M; không gọi nó là audit message hoặc xem là đã có audit token. Legacy UI sender cũng phải đúng trang UI cho phép; không giữ phép tin mọi URL có cùng prefix extension. Các route capture cũ chỉ đi adapter legacy rõ ràng, không được biến thành audit grant.

Không tạo implementation giả cho SITE/SCAN/VIEW/SAVE. Router có registry capability dùng chung: message được khai báo nhưng handler nghiệp vụ chưa có trả OPERATION_NOT_READY, không tạo job hoặc báo thành công. Test handler dùng để chứng minh boundary phải ghi rõ là integration double; không chứng minh scan sản phẩm đã chạy. GET_JOB/CANCEL_JOB và repository job/receipt thuộc implementation thật của PROTO.

Không hỗ trợ observation chunk/checkpoint, MotionAssessment hoặc generic capture lease trong profile này. Message A2 đã khai báo trả UNSUPPORTED_AUDIT_FEATURE sau xác định sender class; không có side effect. Không thêm debugger/webRequest/webNavigation/cookies hoặc MAIN hooks.

## 2. Kiểu cơ sở, envelope và errors

Dùng UUID, Hash, LocalId, UTCDate và safe JSON từ [PageAnalysis A1](page-analysis-v1.md). BrowserDocumentId là kiểu riêng: chuỗi opaque không rỗng, tối đa 128 ký tự ASCII, không C0/U+007F; giữ exact case, không tự thêm dấu gạch hoặc normalize. Browser cấp ID; format đúng không cấp authority. Probe Chrome158 đã trả dạng 32 uppercase hex, vì thế tuyệt đối không kiểm BrowserDocumentId bằng regex UUID của extension. documentSessionId, record ID, grant và token của extension vẫn là UUID. Không dùng PageAnalysis validator để giả validate Job. Closed object nghĩa required fields đúng bảng; optional chỉ khi ghi ?. Không gọi accessor/toJSON, không nhận Blob/API object/function/undefined/nonfinite/cycle. Diagnostic path giữ schema fields/index, dynamic key thành $key.

```text
Request = {protocolVersion:1, requestId:UUID, type:AuditType, payload:ClosedPayload}
Success = {ok:true, requestId:UUID, data:TypeResult}
Failure = {ok:false, requestId:UUID|null,
           error:{code:ErrorCode,message:string,retryable:boolean,details:{path?:string}}}
```

message là chuỗi cố định do extension tạo, tối đa 256 ký tự; không nối Chrome error.message, source URL, token, draft hoặc website text. details tối đa 1 KiB JSON, chỉ path đã lọc. requestId:null khi không đọc được UUID hợp lệ; không echo input requestId tùy ý. UNKNOWN/unsafe type không được echo.

Lệnh thường tối đa 256 KiB UTF-8 JSON, depth32/node50.000/string64KiB. COMPLETE_ANALYSIS tối đa 1 MiB riêng analysisDraft, depth32/node50.000/string64KiB cho riêng draft; toàn envelope tối đa 1 MiB + 4 KiB, depth34/node50.016/string64KiB để giữ overhead wrapper bắt buộc. Fingerprint cũng phải chứa trọn payload wrapper hợp lệ ở các trần này. Dùng protocol-owned bounded walker/canonical serializer theo UTF-16 như DATA-001; không gọi trực tiếp canonicalJSON của DATA-001 lên envelope lớn vì helper ấy có tổng trần1MiB, và không nới giới hạn PageAnalysis. Callback không được stringify input chưa kiểm an toàn để đo. Hash yêu cầu SHA256 canonical exact payload, không scrub payload rồi coi là request cũ.

| Code | Nghĩa / retryable |
|---|---|
| BAD_MESSAGE | Sai shape/type/size/value; false |
| UNSUPPORTED_PROTOCOL | protocolVersion khác 1; false |
| UNSUPPORTED_AUDIT_FEATURE | Message/kind A2 ngoài profile; false |
| UNAUTHORIZED_SENDER | Sai extension/UI path/frame/token/grant hoặc thiếu danh tính bắt buộc; false |
| STALE_DOCUMENT | Document/origin/session binding không còn khớp; false |
| REQUEST_CONFLICT | requestId đã dùng với type/payloadHash/actor khác; false |
| OPERATION_NOT_READY | Handler nghiệp vụ chưa triển khai/đăng ký; true, thao tác mới dùng ID mới |
| ANALYSIS_BUSY | Document có scan đang active; true |
| ANALYSIS_THROTTLED | Chưa đủ 3 giây hoặc quá 10 auto scans/document; true, manual không vượt throttle |
| GENERATION_MISMATCH | Không phải current+1 hoặc retry generation hiện có; false |
| PERMISSION_DENIED / PERMISSION_REVOKED | Không có/mất quyền thực; false |
| JOB_NOT_FOUND | Không có job/receipt yêu cầu; false |
| JOB_CANCELLED / JOB_INTERRUPTED | Terminal hoặc không thể phục hồi binding; false |
| STORAGE_LIMIT / DB_BLOCKED | Lỗi quota/DB nhận diện được; true |
| INTERNAL_ERROR | Lỗi handler/browser/DB không phân loại được; true, fixed generic message không raw cause |
| AUDIT_RESULT_EXPIRED | Receipt còn nhưng ephemeral không còn; false |

Các lỗi validator PageAnalysis được map thành BAD_MESSAGE với path đã lọc; HASH_MISMATCH của nguồn lưu do repository owner kiểm, không nhận là một sender error. Error retryable chỉ nghĩa có đường khôi phục, không cho worker tự lặp permission prompt hoặc tạo thao tác mới cùng requestId.

## 3. Danh tính và authorization

UI: sender.id đúng chrome.runtime.id; parse sender.url, protocol chrome-extension:, hostname chính xác runtime.id, không userinfo; pathname đúng /popup.html hoặc /studio.html. Hash Studio route được phép, không dùng nó làm quyền. SET_ANALYSIS_SITE/GET_JOB/CANCEL_JOB/START_PAGE_ANALYSIS dùng cả hai UI; SAVE/GET/LIST/DELETE_AUDIT_RECORD chỉ Studio. Không so prefix tùy ý hoặc dùng URL.origin của custom scheme làm kiểm tra duy nhất.

Content: sender.id đúng runtime.id; sender.tab.id/windowId là nonnegative safe integer; sender.frameId===0; sender.documentId là BrowserDocumentId; sender.url là HTTP(S), origin chuẩn hóa đúng SitePolicy; sender.origin nếu có phải cùng origin và không opaque. Thiếu documentId/frameId fail closed trong A1. Nếu documentLifecycle được cung cấp và khác active thì từ chối; field này không thay probe vì lifecycle có thể đã đổi.

Worker xác minh document trước admission và ngay trước commit/abort qua source guard: minimal isolated scripting probe chỉ đọc location.href, dùng main-frame target khi bắt đầu UI, và target documentIds:[boundDocumentId] khi đã có binding. Kiểm InjectionResult documentId/frameId và exact origin. Không inventory/style hoặc đọc page text trong guard. Không lấy tabId/windowId/origin/mode từ content payload làm quyền. Không thêm webNavigation chỉ để lấy documentId.

Autorun cần enabled exact-origin policy VÀ host permission thực ở admission/completion; manual cần grant worker đã tạo từ thao tác UI và probe có quyền thật. Studio tab khác tự gửi START không chứng minh activeTab nguồn; scripting thiếu quyền trả lỗi, không xin ngầm host. Disable/revoke/navigation invalidates active binding; completion cũ không commit.

Mọi authorization chạy trước receipt replay. Với terminal content retry đúng requestId/type/payloadHash/actor, receipt chỉ cho trả ACK cũ sau kiểm document hiện tại/authorization, không thực thi lại; không cần khôi phục raw token đã xóa. Request mới cần binding/token còn hiệu lực. Không trả raw token trong GET_JOB hoặc receipt.

## 4. Payload và response A1

| Type / sender | Payload exact | data / kết quả |
|---|---|---|
| SET_ANALYSIS_SITE / UI | {origin:string,enabled:boolean} | Kết quả Site owner; thiếu handler trả OPERATION_NOT_READY |
| START_PAGE_ANALYSIS / UI | {tabId?:NonnegativeInt,regionNodeKey?:LocalId} | {jobId:UUID}; grant chỉ chuyển tới isolated bootstrap đúng document |
| ANALYSIS_HELLO / content | {documentSessionId:UUID,generation:PositiveInt,trigger:Trigger,manualGrant?:UUID} | BindingResult hoặc TerminalResult |
| COMPLETE_ANALYSIS / content | {jobId:UUID,token:UUID,analysisDraft:PageAnalysisDraft} | {jobId:UUID,ephemeralAnalysisId:UUID,contentHash:Hash} sau commit sink |
| ABORT_ANALYSIS / content | {jobId:UUID,token:UUID,reason:AbortReason} | {job:PublicJob}; không generic CANCEL_JOB content |
| GET_JOB / UI | {jobId:UUID} XOR {requestId:UUID} | {kind:'job',job:PublicJob} hoặc {kind:'receipt',receipt:PublicReceipt} |
| CANCEL_JOB / UI | {jobId:UUID} | {job:PublicJob}; job terminal giữ nguyên |
| SAVE_ANALYSIS / Studio | {ephemeralAnalysisId:UUID} | {id:UUID,contentHash:Hash}; do Save owner |
| GET_AUDIT_RECORD / Studio | {kind:'analysis',id:UUID} | {record:PageAnalysis}; metadata không Blob |
| LIST_AUDIT_RECORDS / Studio | {kind:'analysis',cursor?:string,limit?:Int[1..100]} | {items:Summary[],cursor:string\|null}; default20, cursor opaque ≤1024 bytes/no C0/DEL, repository owner chốt codec |
| DELETE_AUDIT_RECORD / Studio | {kind:'analysis',id:UUID} | {id:UUID}; retention/reference checks do repository owner |

```text
Trigger = initial | mutation | resize | history | pageshow | resume | manual
AbortReason = HIDDEN | DOM_CHANGED | VIEWPORT_CHANGED | TARGET_DETACHED | PAGEHIDE
            | NAVIGATED | DISABLED | PERMISSION_REVOKED | BUDGET_EXCEEDED
            | COLLECTOR_ERROR | SCANNER_UNAVAILABLE
BindingResult = {status:'running',jobId,token,generation,trigger,analysisMode,
                 documentSessionId,leaseExpiresAt,scope:Scope}
TerminalResult = {status:'terminal',job:PublicJob}
```

HELLO có manualGrant thì chỉ khớp grant; first consumption của queued grant phải trước expiresAt và grant sai/hết hạn không fallback autorun. Sau khi HELLO đã accepted, running retry dùng consumed grant đúng giá trị/session cùng token lease5s còn hiệu lực; không đòi original grant TTL10s còn hạn, không consume lại hoặc kéo dài lease. Không grant thì chỉ autorun. generation safe integer dương; mode manual yêu cầu trigger manual, autorun cấm trigger manual. Mỗi browser documentId pin documentSessionId ở HELLO đầu tiên; thay session ID không reset counter, trả STALE_DOCUMENT, cần document/bootstrap reconciliation của Site owner.

analysisDraft là PageAnalysis public draft thiếu contentHash (hoặc field hash được bỏ khi projection), không nhận raw API object. COMPLETE phải khớp documentSessionId, collection.generation/trigger, scope và origin của job. Scope theo PageAnalysis v0.2 là closed union `{mode:"page-inventory",regionNodeKey:null}` hoặc `{mode:"selected-region",regionNodeKey:LocalId}`; literal `page` không hợp lệ. START thiếu key dùng page-inventory; có key phải giữ nguyên selected scope qua job/grant/token/restart. Không khôi phục được node key thì abort TARGET_DETACHED, không tự đổi sang page-inventory. Sink phải dùng DATA-001 projection/validation/hash; giữ provenance thời gian đo và không tự dựng thiếu metadata bằng giá trị giả. Public record UUID/time/enrichment từ worker do Scan/Save owner cấp, không là quyền từ content.

ABORT yêu cầu cùng binding/token/current document như COMPLETE. NAVIGATED từ document đã mất có thể bị từ chối STALE_DOCUMENT; deadline vẫn đóng job cũ. COLLECTOR_ERROR/SCANNER_UNAVAILABLE kết thúc failed; các AbortReason khác kết thúc interrupted. DISABLED/PERMISSION_REVOKED có thể đến sau khi authority đã mất: current-document/permission guard vẫn được giữ, worker teardown hoặc deadline sẽ đóng job nếu abort bị từ chối. Nếu collector có valid partial result thì gửi COMPLETE với coverage partial/limitedReasons, không vừa abort vừa báo result complete. Không nhận reason text tùy ý. Late COMPLETE sau abort/cancel/expired bị bỏ.

Tập A2 bị từ chối: START_OBSERVATION, OBSERVATION_CHUNK, STOP_OBSERVATION, MARK_OBSERVATION_CHECKPOINT, SAVE_MOTION_ASSESSMENT, ACCEPT_MOTION_ASSESSMENT; kind observation/motion-assessment cũng UNSUPPORTED_AUDIT_FEATURE. Những type audit lạ khác trả BAD_MESSAGE.

## 5. Private controls và durable records

Hằng số app: manual grant TTL10.000 ms; scan running lease/deadline5.000 ms từ HELLO accepted; scanner wall budget2.000 ms; throttle3.000 ms; auto count10/browser document kể cả initial. Lease5s bao gồm vận chuyển/validate, không nới wall budget scanner. Không heartbeat kéo dài scan; generic lease30s của tác vụ M không áp vào audit scan này.

```text
DocControl = {tabId,windowId,documentId:BrowserDocumentId,origin,documentSessionId:null|UUID,
              generation:NonnegativeInt,autoCount:Int[0..10],
              lastStartedAt:null|UTCDate,activeJobId:null|UUID}
ManualGrant = {grant:UUID,jobId,tabId,windowId,documentId:BrowserDocumentId,expectedOrigin,
               generation,scope:Scope,issuedAt:UTCDate,expiresAt:UTCDate,
               consumedBy:null|{documentSessionId:UUID,helloRequestId:UUID}}
TokenBinding = {jobId,token:UUID,tabId,windowId,documentId:BrowserDocumentId,documentSessionId,
                expectedOrigin,analysisMode,generation,trigger,leaseExpiresAt,scope:Scope}
Job = {id:UUID,requestId:UUID,kind:'page-analysis',
       state:'queued'|'running'|'succeeded'|'failed'|'cancelled'|'interrupted',
       createdAt:UTCDate,updatedAt:UTCDate,leaseExpiresAt:UTCDate,
       phase:'awaiting-hello'|'collecting'|'validating'|'finished',
       binding:{tabId,windowId,documentId:BrowserDocumentId,documentSessionId:null|UUID,
                expectedOrigin,analysisMode:'manual'|'autorun',generation,trigger,
                 autoCount:Int[0..10],scope:Scope},
       result:null|{ephemeralAnalysisId:UUID,contentHash:Hash},
       error:null|{code:ErrorCode,retryable:boolean}}
Receipt = {requestId:UUID,type:AuditType,payloadHash:Hash,actorKey:string,
           createdAt:UTCDate,expiresAt:UTCDate,jobId:null|UUID,
           state:'pending'|'succeeded'|'failed',
           result:null|ReceiptResult,error:null|SafeError}
ReceiptResult = {kind:'job',jobId:UUID}
              | {kind:'ephemeral',jobId:UUID,ephemeralAnalysisId:UUID,contentHash:Hash}
              | {kind:'record',id:UUID,contentHash:Hash}
              | {kind:'ack',jobId:UUID}
PublicJob = {id,requestId,kind,state,createdAt,updatedAt,leaseExpiresAt,phase,result,error}
PublicReceipt = {requestId,type,createdAt,expiresAt,jobId,state,result,error}
```

Job.error.retryable phải bằng retryability cố định của code từ auditFailure; analysisMode manual khi và chỉ khi trigger manual. Các field này không nhận boolean/enum tùy ý trái quan hệ.

DocControl/ManualGrant/TokenBinding ở storage.session với access TRUSTED_CONTEXTS; không mở quyền read trực tiếp cho content script. Raw token/grant chỉ ở session và isolated module closure, không DOM/window.postMessage/log/record/export. Jobs/receipts ở DB v3; binding là private control metadata, không public/export, chỉ origin đã chuẩn hóa, không full URL/path/title/page text. Control record không là lịch sử người dùng lưu.

Receipt payloadHash = SHA256(UTF8(canonical({type,payload}))), không gồm requestId/protocolVersion. actorKey do worker tạo: 'ui' cho hai UI cho phép, hoặc 'content:'+tabId+':'+browserDocumentId. Authorize role/type trước replay, nên Popup không lấy quyền Studio từ actorKey chung. Actor không bao giờ do payload chọn. Request ID global unique trong receipts. Type/hash/actor khác cùng ID trả REQUEST_CONFLICT, không ghi đè receipt.

Read-only GET_JOB/GET/LIST không tạo receipt mới. Mutation receipt giữ24h; chỉ dọn expired receipt khi không còn active job gắn nó. Terminal job giữ ít nhất đến khi mọi receipt trỏ nó hết hạn; không xóa active/queued job để giải quota. Không dùng receipt result làm bằng chứng ephemeral còn tồn tại. GET_JOB thành công có thể cho biết job succeeded nhưng route đọc result trả AUDIT_RESULT_EXPIRED sau browser restart/eviction; không tự chạy lại scan.

## 6. Generation, transaction và crash ordering

Tất cả admission/completion/abort/cancel đi qua một worker queue per browser document; queue là mutex trong phiên worker, durable preconditions vẫn đọc lại trong transaction. Không đưa async SHA256, Chrome APIs hoặc Promise await vào IndexedDB transaction đang mở. Chuẩn bị safe input/hash/permission probe trước, đọc lại Job/Receipt state khi commit. Mọi write jobs+receipts cùng một IDB transaction.

1. Validate envelope → authorize sender/type → tính payloadHash → kiểm receipt. Retry đúng tuple trả job/result/terminal outcome đã có, không tăng generation/count hoặc tạo token mới.
2. Manual START resolve tab/document thật trước; dùng current+1, kiểm throttle/active job và reserve grant/job. Autorun HELLO chỉ nhận current+1, autoCount<10, không active scan, đủ3s. Manual không tăng autoCount nhưng vẫn chịu throttle/one-active. HELLO retry generation hiện có khi running cần live exact binding và grant đã consume nếu manual; requestId mới chỉ được receipt-only trên binding còn hiệu lực. Khi terminal chỉ replay receipt đúng requestId/type/payloadHash/actor và trả TerminalResult không secret; requestId mới tới terminal generation trả UNAUTHORIZED_SENDER, không tạo receipt. Khác context không là retry. UI giữ original requestId hoặc dùng GET_JOB khi mất response.
3. Tạo queued Job + pending Receipt trong IDB transaction. Sau commit, ghi DocControl counter/reservation và grant/token qua một storage.session.set; chưa trả token hoặc cho collector inventory trước bước này.
4. Sau session commit, transaction chuyển job running/phase collecting và receipt thành succeeded với result kind job; HELLO mới được trả BindingResult. Manual START có job queued/awaiting-hello, lease grant10s; HELLO consume grant rồi chuyển running với lease5s. START reservation ghi lastStartedAt để chống flood grant; HELLO hợp lệ của chính reservation ấy không tự vướng throttle lần hai và cập nhật lastStartedAt theo thời điểm scan thật, nên scan kế tiếp vẫn chờ đủ3s. Raw token không nằm trong receipt.
5. Nếu session write hoặc bước running transaction lỗi, đánh job interrupted/failed và receipt failed khi DB còn ghi được, xóa control mới thuộc job; không giảm counter đã commit và không tái sử dụng generation đã reserve. Khi session chưa commit nhưng queued job tồn tại, recovery lấy generation lớn nhất của job cùng tab/browserDocumentId làm high-water mark; không phát lại generation ấy.
6. COMPLETE/ABORT/CANCEL đọc lại job nonterminal, current binding/generation, deadline, quyền và source guard trước commit. COMPLETE sink phải ghi result thành pending ephemeral có jobId/hash trước terminal DB transaction; pending ephemeral chỉ đọc được khi job succeeded với cùng ID/hash. Sau DB commit mới expose pointer/result. Sink không có khả năng pending/commit-check thì chưa được đăng ký, trả OPERATION_NOT_READY thay success giả.
7. Crash sau pending ephemeral trước DB succeeded: recovery bỏ pending entry hoặc tiếp tục kiểm đúng record/binding còn lease; mặc định interrupted nếu không đủ căn cứ. Crash sau DB succeeded trước pointer: lookup theo job.result + hash khôi phục pointer, không tạo snapshot mới. Session result mất thì trả expired, không đổi succeeded thành một lần scan khác.
8. ABORT/CANCEL transaction ghi terminal job + receipt ACK cùng lúc; terminal job giữ nguyên nếu yêu cầu hủy đến sau succeeded. Pending ephemeral của job thất bại không được expose; cleanup chỉ xóa entry đúng job/hash, không xóa kết quả mới hơn cùng tab.
9. Worker restart init barrier nạp DB/session trước xử lý messages. Expired lease hoặc không xác minh current document/authority → interrupted. Queued manual job cần ManualGrant còn hạn đúng binding; running job cần TokenBinding/control, không đòi token cho giai đoạn chưa HELLO. Thiếu control tương ứng → interrupted. Nếu toàn bộ binding/counter còn, lease chưa hết và source guard hợp lệ thì tiếp tục đúng job/token; không tự tăng deadline. Storage.session mất khi reload/disable/update/browser restart cũng fail closed; không nhận là worker restart thông thường.
10. Deadline timer đang sống đóng job khi hết hạn; mỗi API cũng kiểm expiry vì timer có thể bị dừng. Không ping giả để giữ worker. Late result không thể biến interrupted thành succeeded.

Các permission/source guard và IDB transaction không là atomic snapshot của toàn trang; scanner vẫn phải ghi partial/changed khi quan sát mutation/hidden/generation đổi. Không dùng việc ACK message để khẳng định quan sát đã ổn định.

## 7. Card/allowlist đề xuất và kiểm chứng

Module owner: protocol.js pure envelope/payload/error/sender classification; jobs.js durable IDB transaction/receipt/job projections; control.js trusted session controls/init/deadline/counter; router.js strict dispatch/capability authorization; background.js audit-first entry. Tên module là đầu vào W2, chưa nói file đã tồn tại. Không sửa legacy capture client hoặc DATA-001/DB migration trong task này nếu không có bug nguồn được review.

Checks W2 tối thiểu:

| Check | Oracle và expected | Lớp |
|---|---|---|
| PROTO-C01 | Closed envelope/payload; exact maximum1MiB draft + wrapper parse/fingerprint thành công; vượt byte/depth/node/string tương ứng bị từ chối, không clamp; unknown requestId/error path và INTERNAL_ERROR không echo canary/raw cause | Pure |
| PROTO-C02 | Exact Popup/Studio path; extension prefix-lookalike, iframe, thiếu documentId, opaque/mismatched origin, wrong token bị từ chối; counter không đổi | Pure + Chrome sender |
| PROTO-C03 | Hai request cùng ID/type/payload/actor đồng thời → một job/receipt; đổi một byte/type/actor → REQUEST_CONFLICT | Real IndexedDB + worker |
| PROTO-C04 | Retry HELLO cùng generation (cả ID mới) không tăng count; gap/current+2/stale session rejected; manual grant sai không fallback autorun | Integration + Chrome |
| PROTO-C05 | Grant hết10s, lease hết5s, scan auto10/throttle3s và manual vẫn throttle; clock input chỉ worker cấp | Deterministic clock + browser |
| PROTO-C06 | Inject fault trước/sau mỗi DB/session boundary; restart có/mất control; không duplicate job/snapshot hoặc expose pending result | Real IndexedDB + session restart |
| PROTO-C07 | Abort mỗi enum/cancel UI, repeated ACK và late COMPLETE; content CANCEL_JOB bị từ chối; pending old result không xóa newer result | Integration + real sender |
| PROTO-C08 | Audit malformed/protocolVersion/audit type không rơi vào legacy; A2 unsupported, missing handler NOT_READY, không fake side effect | Production router integration |
| PROTO-C09 | GET_JOB by requestId phục hồi lost response, public projections không token/binding/payload, receipt expiry không xóa active job | Real IndexedDB |
| PROTO-C10 | Browser thật UI page + isolated main frame + iframe, reload cùng URL documentId mới, SPA origin guard, revoke/disable, worker stop/restart | Chrome persistent profile |
| PROTO-C11 | Legacy integration suite hiện có vẫn đạt; ghi riêng legacy token debt, không sửa golden/expected để che regression | node qa/test_integration.mjs |
| PROTO-C12 | Clean listeners/timers/session controls; source fingerprints sau fix khớp report, giữ evidence fail | Review + recheck |

Unit/doubles không thay Chrome sender/document identity hoặc real IndexedDB transaction/restart. Capability doubles chỉ chứng minh router gọi/không gọi đúng boundary; scan/user Save/browser behavior sẽ được owner task kiểm lại khi có handler thật. User acceptance không áp dụng cho pure infrastructure task; milestone A1 vẫn chưa đạt.

## 8. Module seams và chia child tasks

Parent A1-PROTO-001 chỉ PASS khi các child task dưới đây PASS đúng phạm vi. ENVELOPE không vượt DB dependency để làm JOBS/CONTROL/ROUTER. Bảng là contract exports dự kiến để W2 chốt; không là module đã triển khai.

| Child / module sở hữu | Exports hoặc interface | Phụ thuộc / giới hạn |
|---|---|---|
| ENVELOPE / protocol.js | shouldRouteAudit(input):boolean; validateAuditRequest(input):RequestValidation; classifyAuditSender(sender,extensionId):SenderValidation; authorizeAuditType(type,actor):SafeError\|null; requestFingerprint(request):Promise<Hash>; auditFailure(requestId,code,path?):Failure | DATA-001; pure, không Chrome/DB/clock/random/network |
| JOBS / jobs.js | createAuditJobAndReceipt; getAuditJob/getAuditReceipt/listAuditJobs; transitionAuditJob; commitAuditReceipt; publicAuditJob/publicAuditReceipt; pruneAuditReceipts — exact API mục8.1 | DATA-002 + ENVELOPE; real IDB conditional/atomic writes; không session/grant hoặc URL probe |
| CONTROL / control.js | createAuditController(dependencies) → startManual/hello/complete/abort/cancel/getJob/reconcile/dispose; dependencies jobs/session/sourceGuard/sitePolicy/resultSink/now/timers/uuid | ENVELOPE + JOBS; owns queue, grant/token/generation/leases và cleanup; production deps thật, test substitutions ghi rõ |
| ROUTER / router.js + background.js | createAuditRouter(dependencies) → dispatch(input,sender):Promise<Response>; handler registry cho Site/Repository owners, absent→NOT_READY; listener adapter sendResponse/return true | Cả ba child trên; real Chrome sender/DB/restart và legacy regression |

RequestValidation exact: {ok:boolean,request:Request|null,requestId:UUID|null,error:SafeError|null}. SenderValidation exact: {ok:boolean,actor:Actor|null,error:SafeError|null}. Không tự tạo requestId trong validator. Actor là {kind:'ui',page:'popup'|'studio',actorKey:'ui'} hoặc {kind:'content',tabId,windowId,documentId:BrowserDocumentId,origin,actorKey}; classifier không tuyên bố permission/policy/document hiện tại đã xác minh.

shouldRouteAudit không đọc getter: bất kỳ protocolVersion/audit type hoặc input không đủ là flat legacy request đã biết đều vào audit rejection path. Nó không cấp quyền, không xác nhận payload. requestFingerprint chỉ nhận request đã validate, SHA256 theo mục5; không dùng hash API của PageAnalysis cho request. Serializer/walker protocol sở hữu trần wrapper mục2, vẫn dùng UTF-16 key ordering/scalar JSON và giữ exact payload; helper DATA-001 không bị thay giới hạn. Child ENVELOPE chỉ chứng minh pure parsing/classification; real sender authority ở ROUTER.

JOBS chuẩn bị hash/time ngoài transaction, commit chỉ theo expectedStates và receipt tuple. CONTROL không sửa DB schema hoặc public PageAnalysis schema. ROUTER không tạo domain handlers giả để vượt dependency; owner task phải gắn handler thật trước khi luồng ấy được gọi là working. GET_JOB/CANCEL_JOB thuộc controller thật, không registry trống.

### 8.1. JOBS: API và transaction đã review

JOBS không gọi Chrome, source guard, storage.session hoặc sink. Kiểm input/time/hash trước transaction; callbacks IndexedDB không await crypto/network/Chrome. Mọi mutation liên quan jobs/receipts dùng cùng transaction readwrite trên cả hai store; chỉ resolve sau oncomplete. Input/stored records được kiểm closed shape riêng, không dùng validator PageAnalysis. Input sai trả BAD_MESSAGE; stored record hỏng trả INTERNAL_ERROR cố định và giữ nguyên dữ liệu.

```text
JobWriteResult = {
  outcome:'created'|'updated'|'receipt-only'|'replayed'|'state-mismatch',
  job:Job, receipt:Receipt|null
}
JobPatch = {state,phase,updatedAt,leaseExpiresAt,
            documentSessionId:UUID|null,result,error}
createAuditJobAndReceipt(job,receipt,options?:{signal?:AbortSignal}):Promise<JobWriteResult>
transitionAuditJob(jobId,expectedStates,update:JobPatch|null,receipt:Receipt|null,
                   options?:{signal?:AbortSignal})
  :Promise<JobWriteResult>
commitAuditReceipt(receipt,expectedState:'missing'|'pending',
                   options?:{signal?:AbortSignal})
  :Promise<{outcome:'created'|'updated'|'replayed'|'state-mismatch',receipt:Receipt|null}>
listAuditJobs({cursor?:UUID,limit?:Int[1..100]})
  :Promise<{items:Job[],cursor:UUID|null}>
```

1. Create nhận queued/awaiting-hello Job với result/error null và pending Receipt cùng requestId/jobId. Lease ban đầu là createdAt+10.000ms cho manual và +5.000ms cho autorun. Create tạm đọc candidate autoCount như safe integer>=0 để policy guard trả ANALYSIS_THROTTLED khi >10/mismatch; không commit >10. Stored/get/public/transition vẫn Int[0..10]. Binding scope/autoCount bắt buộc; manual queued chưa HELLO có documentSessionId:null, autorun đã có UUID từ HELLO. Initiating receipt khi create phải là START_PAGE_ANALYSIS/actor ui cho manual, ANALYSIS_HELLO/actor content đúng binding cho autorun; HELLO consume manual grant chỉ đi transition của reservation đã có. Không nhận manual+HELLO như một admission mới. Tạo hai record atomically. Existing receipt cùng type/payloadHash/actorKey replay record cũ, bỏ candidate ID/time mới; khác tuple hoặc Job.id collision với request khác trả REQUEST_CONFLICT. Orphan receipt trỏ missing job là integrity error. Losing concurrent admission phải trả outcome replay và CONTROL không được ghi session/counter của candidate thua. Cùng transaction admission đọc lại mọi job của (tabId,documentId), lấy max generation và autoCount từ job thế hệ mới nhất: candidate generation=current+1, autoCount=prior+1 khi autorun hoặc giữ prior khi manual; lần đầu lần lượt1/0. Sai generation trả GENERATION_MISMATCH; quá count10 hoặc sai count trả ANALYSIS_THROTTLED. Còn queued/running job trả ANALYSIS_BUSY; CONTROL phải interrupt expired job trước khi admit mới. Throttle3giây kiểm lại theo latest start: manual chưa HELLO dùng createdAt; còn lại leaseExpiresAt-5.000ms. Không lấy updatedAt terminal làm scan start. Hash/time/record checks chuẩn bị trước TX nhưng durable preconditions được đọc lại trong TX; không thêm index/schema.
2. Transition đọc receipt trước kiểm expectedStates. Terminal receipt cùng tuple chỉ replay. Pending receipt cùng tuple có thể finalize pending→succeeded/failed cùng job patch; jobId/createdAt/expiresAt của receipt không đổi. New receipt có thể tạo cùng transaction. expectedStates không khớp trả state-mismatch, job hiện tại và receipt:null; không ghi gì. Receipt/job association và actor role phải khớp operation; JOBS không thay authorization nguồn của CONTROL.
3. Patch đúng đủ bảy field trên. Job id/requestId/kind/createdAt và binding ngoài documentSessionId bất biến, gồm scope/autoCount. documentSessionId chỉ null→UUID khi queued→running, không đổi UUID đã pin. updatedAt không giảm. Lease không extend sau running; queued→running dùng updatedAt+5.000ms. Matrix: queued→queued giữ awaiting-hello; queued→running collecting; queued→failed/cancelled/interrupted finished; running collecting→running validating; running collecting/validating→succeeded/failed/cancelled/interrupted finished. Terminal job không nhận patch khác null. succeeded có result và không error; terminal khác có error/null result; nonterminal result/error null.
4. update:null là receipt-only: giữ job nguyên byte, kể cả terminal. Dùng cho HELLO retry requestId mới của generation đã có hoặc ACK cancel đến sau terminal. expectedStates vẫn được kiểm. receipt:null cho phép lifecycle transition nội bộ, không tạo receipt giả. Kết quả là frozen snapshot tách khỏi object caller.
5. ReceiptResult bổ sung `{kind:'site-policy',origin:CanonicalOrigin,enabled:boolean}` và `{kind:'deleted',id:UUID}`. Type/result: START/HELLO→job, COMPLETE→ephemeral, ABORT/CANCEL→ack, SAVE→record, SET→site-policy, DELETE→deleted. Read-only types không có receipt. Pending result/error null; succeeded có đúng result/null error; failed null result/SafeError. SafeError có message cố định theo code, không arbitrary text. Receipt TTL đúng24giờ từ createdAt.
6. commitAuditReceipt chỉ dùng jobId:null cho SET/SAVE/DELETE; cùng tuple/CAS/finalization/replay semantics. Terminal cùng tuple replay trước CAS; existing pending+expected missing hoặc missing+expected pending trả state-mismatch/receipt:null. Pending+expected pending chỉ finalize succeeded/failed, giữ createdAt/expiresAt/jobId; không ghi pending lặp để extend lease/retention. API này không làm domain mutation ở storage.local hoặc repository khác thành atomic. Domain owner phải có pending/recovery/finalization phù hợp trước khi đăng ký capability; không tạo fake job hoặc báo side effect thành công chỉ vì receipt ghi được.
7. listAuditJobs là private paged primary-key cursor cho reconcile/high-water/last generation lookup, default100/max100; không trả qua UI. Không tạo index/schema mới. getAuditJob/getAuditReceipt trả null hoặc frozen validated snapshot. Public projections giữ đúng các field ở mục5, loại binding/payloadHash/actorKey.
8. `pruneAuditReceipts(now,{releasedDocuments?:{tabId,documentId:BrowserDocumentId}[],signal?:AbortSignal}={})` dùng một transaction jobs+receipts. Expired khi expiresAt<=now; giữ queued/running và receipts của chúng. Giữ job có generation lớn nhất mỗi (tabId,documentId) cùng initiating receipt requestId=job.requestId làm durable high-water/autoCount trong lifetime document, kể cả quá24giờ. Điều này bảo vệ counter khi storage.session mất; không lưu token/grant hoặc snapshot. Chỉ giải pin khi document nằm trong releasedDocuments do trusted CONTROL xác minh đã gone, ví dụ tabclosed hoặc browserrestart; permissiondenied/hidden/navigation không là bằng chứng gone vì BFCache. Sau khi không còn pin, terminal job chỉ xóa khi mọi receipt trỏ nó đều expired và được xóa cùng TX. Orphan terminal job không receipt giữ vì thiếu căn cứ tuổi; dangling receipt lỗi integrity, không tự reset. Return `{deletedReceiptIds:UUID[],deletedJobIds:UUID[]}` sorted UTF16. Admission/transition/prune cùng hai store serialize để không chen dangling reference. CONTROL recovery đọc high-water/autoCount/scope từ job đã pin, không tự reset0/1 khi session mất.
9. Write options.signal là trusted AbortSignal, không là JSON record, không hash/store/export. Abort trước open, trước write hoặc trong pending transaction trả JOB_INTERRUPTED, abort TX nếu còn pending, đóng connection đến muộn và bỏ listener ở mọi nhánh. Không tự ghi job interrupted trong operation vừa bị abort; CONTROL dùng operation mới để finalize. Khi TX đã commit không rollback thành failed; controller kiểm kết quả và sửa pointer/publish theo durable state. Prune nhận signal tương tự. Đây là fence để deadline/dispose không để async continuation ghi muộn, không tạo bảo đảm atomic với toàn bộ DOM.


### 8.2. CONTROL: các seam bắt buộc trước W3

CONTROL có card riêng; deps/jobs đã PASS, source guard dùng interface8.4. Các lựa chọn dưới đây là chuẩn trước W3, không là bằng chứng runtime.

```text
createAuditController({jobs,session,sourceGuard,siteAuthority,
  deliverManualGrantToBootstrap?,analysisFactory?,resultSink?,
  now?,uuid?,timers?}) -> frozen {
  ready,startManual,hello,complete,abort,cancel,getJob,reconcile,dispose
}
createChromeAuditSession({chromeApi}) -> frozen {
  initialize(),listOwn(),put(slot),removeExact({jobId,phase})
}
Slot = {version:1,jobId:UUID,phase:'reservation'|'binding',
        control:DocControl,grant:ManualGrant|null,token:TokenBinding|null}
```

1. Request methods nhận frozen ctx theo8.3 và trả TypeResult; ready là Promise init/reconcile gốc, có passive catch nhưng vẫn reject nếu init lỗi. Constructor không có effect ngoài việc bắt đầu ready rõ ràng; native session adapter constructor không gọi Chrome trước initialize. now trả safe epoch milliseconds, uuid trả UUID, timers có setTimeout/clearTimeout; default dùng platform, tests inject deterministic clock/timers. Infrastructure budget5.000ms cho ready/reconcile/pre-job resolve, queue/gate wait, GET_JOB, terminal receipt replay/sink repair và fresh cleanup; không thay grant10s/scan5s/collector2s. Missing delivery cho START hoặc missing factory/sink cho COMPLETE trả OPERATION_NOT_READY trước operation writes. Không đăng ký handler domain giả.
2. Session dùng key bất biến `rlAuditControl:v1:<jobId>:<phase>`, tối đa hai phase/job; cùng key cùng byte là idempotent, khác byte fail closed; adapter dùng per-key mutex quanh read/compare/set để hai put cạnh tranh không cùng thắng. Slot input được descriptor-first validate/copy trước native mutation. Reservation manual chứa grant chưa consume, token null; binding chứa token và consumed grant nếu manual, grant null nếu autorun. Một set bundles toàn slot, không có mutable per-document active pointer. Native set không hỗ trợ AbortSignal: controller fence continuation và validate slot theo durable job/generation; late set của job cũ không thể ghi đè job/phase mới. Cleanup/listOwn chỉ own prefix/keys; malformed own slot giữ nguyên và lỗi an toàn, không clear storage. initialize set TRUSTED_CONTEXTS; enumeration dùng get(null) rồi lọc prefix, không getKeys (Chrome130+) trên minChrome116. Raw secrets không log/export/public.
3. Mỗi exact tab/document có queue; có requestId gate để serialize cùng request qua document khác. Lock order luôn requestId gate→document queue; không acquire ngược thứ tự. Queue/gate wait hết budget không cleanup job của operation khác. Thắng create CAS mới được ghi session/delivery; replay candidate thua không side effect và phải authorize binding của job thắng trước trả. Counter/generation/throttle dựa durable latest job, session chỉ là control đang dùng. Pin documentSessionId đầu tiên theo session hoặc durable job; thiếu session không reset high-water hoặc repin tùy ý. Không suy document gone từ permission/navigation/BFCache.
4. Mỗi operation có epoch+AbortController. Dependency invocation qua thunk kiểm abort/epoch trước call, race deadline, kiểm lại ngay sau await; losing promises có rejection handlers. Lease timer phải invalidate/race operation ngoài queue để queue treo vẫn được giải phóng, rồi fresh bounded cleanup epoch/signal mới dùng JOBS CAS vì signal operation cũ đã abort. Nếu write thực đã commit nhưng response đến muộn, cleanup phải reread durable state và giữ succeeded/ref; không đoán DB failure từ timeout. Mọi durable writes nhận signal. Native session/delivery không có bảo đảm hủy side effect đã phát; mọi continuation đến muộn bị fence, late private slot exact-job được cleanup khi settle/reconcile. dispose hủy epochs/timers tức thì, bounded cleanup không đợi promise ngoài treo mãi. Cleanup nội bộ chỉ terminalize nonterminal hoặc xóa exact owned slot/ref, không stage snapshot mới.
5. siteAuthority.isAllowed(origin,signal) trả true chỉ khi policy exact-origin enabled và host permission thực còn; không xin prompt. Dùng trước admission autorun và trước commit/replay của job autorun. Manual dùng grant do worker tạo + source guard thực, không yêu cầu bật site. sourceGuard nhận narrow identity binding của8.4. deliverManualGrantToBootstrap({binding,jobId,grant,generation,scope,expiresAt},signal) chỉ gửi đúng documentId, trả Promise<void> ACK delivery/acceptance, không đợi HELLO/collector/completion khi START đang giữ document queue. Bootstrap có thể dispatch HELLO bất đồng bộ trước ACK nhưng phải trả ACK không phụ thuộc HELLO response. UI chỉ nhận jobId. Manual ordering: create queued+pending START→put reservation→delivery ACK→receipt-only finalize START succeeded, job còn queued. Nếu crash sau put/delivery trước finalize, original START retry re-deliver cùng grant idempotent rồi finalize; HELLO chứng minh đúng live grant cũng có thể finalize pending initiating START trước running transaction riêng của HELLO. Không để START pending vĩnh viễn hoặc báo succeeded delivery chưa có bằng chứng. Không fallback autorun khi grant sai/hết hạn.
6. analysisFactory.prepare({draft,binding,recordId,receivedAt},{signal}) là trusted Scan owner adapter hoặc absent. Worker cấp recordId/receivedAt; factory phải giữ measured collection/environment và không tự điền số đo thiếu. Controller kiểm context của draft (session/generation/trigger/scope/origin) trước factory để enrichment không che provenance sai, rồi dùng DATA001 projectPageAnalysis/hashPageAnalysis/validatePageAnalysis thật, kiểm record.id/createdAt khớp worker inputs, documentSessionId/collection.generation/trigger/scope khớp job và URL HTTP(S) cùng expectedOrigin. A1 chưa có trusted capture/lineage association: derivedFromId null, captureRefs/observationRefs rỗng; content không tự chọn nguồn lưu. Record có contentHash mới; không giữ hash content gửi. Không nhận output sai context rồi sửa scope/session/generation thành đúng.
7. Sink API: stage({jobId,record},{signal}) -> Ref; peek(ref,{signal}) -> null hoặc {...Ref,status:'pending'|'published'}; publish(ref,committedJob,{signal}); discardExact(ref,{signal}); listPending({cursor?,limit},{signal}) -> {items:Ref[],cursor:UUID|null}. Ref closed {jobId,ephemeralAnalysisId,contentHash}, ephemeralAnalysisId=record.id. Stage pending không public; chỉ publish khi durable job succeeded với đúng ID/hash. Sink owner bảo vệ pointer mới hơn và cleanup chỉ exact ref, không xóa theo tab. DB failed trước succeeded thì discard pending exact; DB succeeded rồi publish lỗi thì giữ pending, trả safe error hiện tại, receipt succeeded không rollback. Correct retry/reconcile dùng đúng ref để repair, không stage/tạo record khác; missing entry trả AUDIT_RESULT_EXPIRED. Thiếu sink thật trong app thì COMPLETE chưa sẵn sàng; test sink thay thế không là VIEW acceptance.
8. Reconcile single-flight; sau ready, recovery/cleanup theo cùng document queue hoặc invalidate/abort live epoch trước fresh cleanup, không discard ref của COMPLETE còn thắng và sắp commit. Init dùng internal DAO trực tiếp, không gọi public methods đang await ready gây deadlock. dispose/reconcile đến muộn không được hồi sinh timer/epoch. Recovery enum jobs/private slots, xác minh shape+identity+policy+source và lease. Queued manual chỉ tiếp tục khi reservation/grant hợp lệ; running cần binding/token/control đúng job/session/scope/counter/deadline. Queued autorun chưa running hoặc missing/expired/unverifiable control terminalize interrupted; không phát lại grant/token hay reuse generation. Durable succeeded giữ nguyên, có sink pending thì repair cùng ref; missing result vẫn succeeded/expired. Reconcile({releasedDocuments?}) là internal trusted API, không runtime message; chỉ proof tabclosed/browserrestart mới giải lifetime pin qua prune. GET_JOB không ghi receipt; cancel/abort terminal giữ byte job cũ, authorization vẫn trước replay. Replay receipt succeeded tái dựng exact TypeResult (HELLO terminal trả TerminalResult); failed throw stored fixed SafeError; pending chỉ bounded recovery/finalization hoặc safe interruption, không mặc định success. Terminal replay/repair dùng infra5s thay vì lease job cũ đã hết, không mở lại lease.

Native API đối chiếu 2026-11-27: [Chrome StorageArea](https://developer.chrome.com/docs/extensions/reference/api/storage/StorageArea) xác nhận set chỉ nhận items và get(null) đọc các key; getKeys từChrome130, setAccessLevel từ102. Việc dùng key job/phase để chống ghi muộn là quyết định kiến trúc từ đặc tính async này, không tuyên bố Chrome tự hủy set theo signal.

### 8.3. DISPATCH thuần và RUNTIME integration

ROUTER chia hai child: DISPATCH chỉ routing/response boundary thuần, phụ thuộc ENVELOPE đã PASS và interface dưới đây; RUNTIME mới nối background/sourceGuard/controller thật và phải chờ DISPATCH+JOBS+CONTROL PASS. Không lấy test handler doubles để gọi Chrome authority hoặc parent protocol PASS.

```text
createAuditRouter({extensionId,controller,capabilities={}})
  → Object.freeze({dispatch(input,sender):Promise<Response>})
controller.ready:Promise<void>
ctx = deepFrozenSnapshot({request:Request,actor:Actor,fingerprint:Hash})
controller.startManual/hello/complete/abort/cancel/getJob(ctx):Promise<TypeResult>
capabilities[type](ctx):Promise<TypeResult>
```

Registry chỉ nhận SET_ANALYSIS_SITE/SAVE_ANALYSIS/GET_AUDIT_RECORD/LIST_AUDIT_RECORDS/DELETE_AUDIT_RECORD; không override controller routes, không legacy fallback option. Controller map: START_PAGE_ANALYSIS→startManual, ANALYSIS_HELLO→hello, COMPLETE_ANALYSIS→complete, ABORT_ANALYSIS→abort, CANCEL_JOB→cancel, GET_JOB→getJob. Raw sender không đi vào ctx; actor chỉ chứa trường classifier đã chuẩn hóa.

Dispatch snapshot/validate input, classify sender trước khi trả parser/A2 unsupported error, authorize role cho request hợp lệ, chọn handler, fingerprint, đợi ready rồi invoke. Missing method/capability trả OPERATION_NOT_READY trước invoke/operation writes; không fake job hoặc receipt. ready có passive rejection handler để tránh unhandled rejection trước message đầu; dispatch vẫn nhận rejection và map safe error, không đổi thành success. Có thể có init/reconcile writes do controller.ready, không nhầm chúng thành side effect của request NOT_READY.

Success handler trả data thuần, không Response lồng. Dispatcher kiểm safe JSON, type-result wrapper và public field sets của Job/Receipt, rồi trả Success. SITE result exact `{origin:CanonicalOrigin,enabled:boolean}`. GET/LIST wrappers là `{record:PageAnalysis}` và `{items:Summary[],cursor:string|null}`; full PageAnalysis/source/hash và Summary semantics do repository owner chốt/kiểm trước đăng ký capability. Child DISPATCH không tự tuyên bố domain integrity bằng doubles hoặc sửa/redact payload để làm hợp lệ. Unsafe result/accessor/Blob/oversize/private field ngoài public wrapper trả INTERNAL_ERROR cố định, không raw data. Binary không qua runtime messaging. Response JSON tối đa1MiB+4KiB/depth34/nodes50.016/string64KiB; domain owner phải phân trang/bounded output.

Known typed errors map qua auditFailure với requestId/path đã lọc; unknown exceptions thành INTERNAL_ERROR. Không truyền arbitrary error.message/details/cause. Frozen ctx phải giữ nguyên qua await/handler mutation; không rewrite/hash payload khác payload đã nhận. Tests DISPATCH dùng deterministic controller/capability doubles ghi rõ; real MessageSender/permission/IDB/restart là RUNTIME cùng owner tasks sau.

### 8.4. GUARD: Chrome source identity adapter độc lập

GUARD là child riêng, phụ thuộc ENVELOPE/SITE001 và QA harness đã PASS, không dùng jobs/session/controller. RUNTIME wiring vẫn phải chờ GUARD+DISPATCH+JOBS+CONTROL. API:

```text
createChromeSourceGuard({chromeApi})
 → {resolveSelection({tabId?},signal?):Promise<SourceBinding>,
    assertBinding(binding,signal?):Promise<void>}
SourceBinding = {tabId,windowId,documentId:BrowserDocumentId,expectedOrigin}
```

- Constructor không xin quyền, không inject hoặc probe; không chạm chrome global lúc import. Resolve dùng explicit tabId hoặc tabs.query active/currentWindow; dữ liệu tab/window lấy từ API thật. Chỉ HTTP(S), không credential/unsupportedURL. Scripting probe ISOLATED main frame chỉ trả location.href; kiểm duy nhất một InjectionResult frameId0, documentId hợp lệ và origin khớp tab trước/sau await. Trả origin, không trả href/path/query/title.
- Assert snapshot identity fields từ binding, target documentIds:[boundDocumentId], không kết hợp frameIds. Kiểm actual tab/window/origin và exact returned ID/frame/origin. Missing/malformed result hoặc changed document không accept bằng URL. Nếu bound-target probe lỗi, có thể probe main frame chỉ để phân biệt doc mới (STALE_DOCUMENT) với mất quyền; fallback probe không được dùng làm success của binding cũ.
- Source guard không suy host permission từ policy. Autorun permission/policy do CONTROL kiểm riêng; manual phải thực sự execute probe được bằng quyền browser. Resolve permission failure là PERMISSION_DENIED; binding không thể probe do mất quyền là PERMISSION_REVOKED; identity mismatch là STALE_DOCUMENT. Lỗi có code/message cố định qua auditFailure, không raw Chrome error/cause/url. AbortSignal kiểm trước/sau uncancellable Chrome awaits, reject JOB_INTERRUPTED và không dùng kết quả đến muộn; không gọi observer/DOM inventory/style/media/getContext/fetch hoặc UI prompt.
- Tests thực dùng runtime sources byte-identical trong temporary fixture project, ngoại lệ manifest copy thêm duy nhất required loopback host grant để kiểm scripting/document identity. Report phải nêu original manifest hash, exact manifest diff, runtime source hashes, test fixture scope và cleanup. Đây là extension-context authority tests có declarative fixture grant, không native optional-permission grant/deny hoặc production autorun. Negative localhost/ungranted origin phải thực sự bị Chrome chặn, không thay API thành fake success. Browser source identity tests không được thay bằng doubles; doubles chỉ bổ sung deterministic race/abort/error hygiene.

## 9. Nguồn browser đã đối chiếu

Đối chiếu ngày 2026-11-26: [MessageSender](https://developer.chrome.com/docs/extensions/reference/api/runtime#type-MessageSender) có documentId/frameId và lifecycle không phải bằng chứng bất biến; [scripting target](https://developer.chrome.com/docs/extensions/reference/api/scripting#type-InjectionTarget) cho target theo documentIds, không cùng frameIds. [tabs.sendMessage](https://developer.chrome.com/docs/extensions/reference/api/tabs#method-sendMessage) có document target. [storage.session](https://developer.chrome.com/docs/extensions/reference/api/storage#property-session) mặc định không expose content và mất khi extension reload/disable/update hoặc browser restart; worker restart riêng không được coi là cùng điều kiện mất storage.

Giữ chrome.* và listener sendResponse/return true tương thích minimum Chrome116; tài liệu hiện có thêm browser.* ở phiên bản mới không là lý do nâng minimum hoặc đổi listener tùy tiện.

### Amendment 0.6 — scope và provenance admission

W5 JOBS tìm thấy shorthand `page` trái PageAnalysis v0.2. Chuẩn hóa Scope dùng đúng `page-inventory`; giữ selected-region key nguyên vẹn. Chốt initiating receipt theo mode để không tạo manual reservation bằng content HELLO. Không đổi request envelope/ENVELOPE hoặc DB schema. Bằng chứng JOBS dùng literal cũ không chứng minh compatibility và phải recheck sau sửa; DISPATCH phải dùng cùng closed Scope.

### Amendment 0.8 — CONTROL trước W3

Independent review chốt delivery ACK không chờ HELLO, finalize START receipt rõ ràng, failed/pending replay không success giả, lock order/fresh cleanup/terminal infra budget, native session per-key mutex, pre-factory provenance và reconcile serialize với live COMPLETE. §8.1 JOBS và§8.3/8.4 interfaces giữ nguyên; API slots/factory/sink vẫn như0.7. CONTROL card chia2 lane độc lập với allowlist riêng trước code.

### Amendment 0.9 — TTL grant đã consume

W1 review xác định grant TTL10s áp vào first acceptance, không giới hạn retry của running binding đã accepted có lease5s riêng. STARTt0, HELLOt9, running retryt11 hợp lệ đếnlease14; initial consume>=10 hoặc runningretry>=14 bị từ chối. Không đổi Slot/Job/Envelope API, terminal originalreceipt rule hoặc§8.1/8.3/8.4; SESSION adapter vốn cho phép tokenlease vượt grantTTL nên evidence adapter không bị vô hiệu. CORE BUG06 và regression ghi tại card.

### Rollout A1–A3 — 2026-11-27

Phần unsupported và các capability dự kiến ở profile A1 bên trên ghi lại giai đoạn nền. Runtime hiện hành khai báo closed payload và sender role trong [protocol.js](../../../extension/audit/protocol.js). Các nhóm đã nối gồm:

| Chủ sở hữu | Route hiện hành |
|---|---|
| Analysis | `START_PAGE_ANALYSIS`, `GET_CURRENT_ANALYSIS`, `SAVE_ANALYSIS` và `GET_AUDIT_RECORD`/`LIST_AUDIT_RECORDS`/`DELETE_AUDIT_RECORD` |
| Observation Studio | `START_OBSERVATION`, `STOP_OBSERVATION`, `GET_OBSERVATION_JOB`, `SAVE_OBSERVATION`, `DISCARD_OBSERVATION`, `GET_OBSERVATION_SESSION`, `LIST_OBSERVATION_SESSIONS` |
| Observation UI | `GET_ACTIVE_OBSERVATION`, `MARK_OBSERVATION_CHECKPOINT` từ popup hoặc Studio, kiểm quyền riêng khi yêu cầu ảnh |
| Observation content | `OBSERVATION_CHUNK`, `OBSERVATION_FINISH`, kiểm document/tab/window/token và thứ tự chunk |
| Motion review Studio | `SAVE_MOTION_ASSESSMENT`, `ACCEPT_MOTION_ASSESSMENT`, `GET_MOTION_ASSESSMENT`, `LIST_MOTION_ASSESSMENTS` |

Session được lưu có chủ đích, kiểm hash và tham chiếu đến analysis đã lưu. Marker tách thời điểm yêu cầu, lấy mẫu và giới hạn thời gian chụp. Motion review giữ cặp chưa đủ điều kiện ở chế độ tham khảo. Duyệt mốc tạo bản đánh giá kế tiếp có phạm vi rõ. Các thao tác lease/capture v2 và pairing tĩnh theo profile M vẫn mở.
