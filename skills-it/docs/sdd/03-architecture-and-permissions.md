# SDD 03 — Kiến trúc extension và quyền truy cập

| Thuộc tính | Giá trị |
|---|---|
| Phiên bản | 0.5 |
| Trạng thái tài liệu | Bản thảo chi tiết |
| Trạng thái triển khai | MV3 và các module nền đã có; protocol, job bền vững và chức năng review bên dưới chưa triển khai |
| Cập nhật | 2026-11-26, Asia/Bangkok |
| Mốc | M0; áp dụng M1–M4 và A1–A3 |
| Phụ thuộc | [01](01-product-and-success-criteria.md), [02](02-user-flow.md), hợp đồng tại [04](04-data-and-storage.md) |
| Bằng chứng | Đọc manifest/background/capture/db/Studio; browser E2E chưa xác minh |

## 1. Mục tiêu, phạm vi và hiện trạng

Giữ extension Manifest V3 và JavaScript mô-đun, chia rõ quyền truy cập trang, điều phối, lưu và render. React/TypeScript/CSS thuộc dự án do AI ngoài tạo, không là yêu cầu chuyển framework của extension.

[manifest.json](../../extension/manifest.json) khai báo `activeTab`, `scripting`, `storage`, optional `pageCapture` và optional HTTP/HTTPS host permissions. [background.js](../../extension/background.js) nhận message, inject script, crop và tải asset; trạng thái `pendingCapture`/`lastScreenshot` hiện còn là biến bộ nhớ. [Studio](../../extension/studio.js) xin quyền và đóng gói. Các chức năng job/review/protocol dưới đây là thiết kế đích.

| ID | Yêu cầu | Căn cứ và tiêu chí |
|---|---|---|
| 03-REQ-01 | Mỗi module có ranh giới trách nhiệm và quyền | D-09, CAP-06; trang nguồn không điều khiển được lệnh quản trị |
| 03-REQ-02 | Giao thức có validation, request ID và lỗi có mã | PROD-01…07; thao tác lặp không tạo bản ghi trùng |
| 03-REQ-03 | Tác vụ sống độc lập với popup, chịu được worker gián đoạn | CAP-05, PROD-07; không thông báo đã lưu trước commit |
| 03-REQ-04 | Quyền bổ sung đến từ thao tác rõ của người dùng | D-03, CAP-06; từ chối quyền vẫn xem/xuất capture có giới hạn |
| 03-REQ-05 | Preview và tính diff chạy trong extension, không chạy script nguồn | CAP-06, CMP-04; không có backend Skills IT |

## 2. Hành vi mong muốn và luồng xử lý

### 2.1. Trách nhiệm theo tiến trình

| Thành phần | Sở hữu | Ranh giới |
|---|---|---|
| Popup | Bắt đầu picker, mở Studio, thông báo tác vụ đã bắt đầu | Không giữ snapshot duy nhất hoặc làm nơi chạy tác vụ dài |
| Content script, isolated world, main frame | Picker, đọc DOM/CSS, readiness và token của document | Không tải asset vượt origin, không tự yêu cầu quyền, không gọi lệnh xóa/review |
| Service worker | Kiểm tra sender, cấp job/token, kiểm tra active tab/document, screenshot, fetch có quyền và commit | Không render DOM UI; không tin metadata hoặc tab ID do trang gửi |
| `db.js` và các module nghiệp vụ dùng chung | Repository, validation, hash, transaction và retention | Đọc/ghi qua hàm nghiệp vụ; tránh nhiều đường tự cập nhật cùng record |
| Studio extension page | Kiểm tra capture, xin quyền, replay, tính diff, review, ZIP và download | Chỉ đọc resource qua repository; dữ liệu trang hiển thị bằng text/sanitized renderer |
| Coding AI và localhost | Người dùng cung cấp ZIP hoặc chọn bản chụp đã lưu cho MCP, chạy/sửa dự án và mở bản dựng | AI nhận evidence qua công cụ đọc. Người dùng chạy mã bản dựng trong môi trường localhost. |
| Cầu nối MCP trên Windows | Khi người dùng bấm **Gửi sang AI**, Studio xuất Snapshot Pack của bản chụp đang mở và truyền cho native host đã đăng ký | `nativeMessaging` là quyền bổ sung. Host chỉ công bố ZIP đã nhận đủ và kiểm định, theo ID của bản chụp. Studio giữ đường tải ZIP nếu cầu nối không sẵn sàng. |

Service worker cấp token ngẫu nhiên cho một job, gắn `tabId`, `windowId`, `documentId` khi browser cung cấp và `frameId=0`. Content script trả snapshot cùng token; worker xác minh sender và document trước/sau chụp. Token không được chép vào DOM, log, export hoặc `window.postMessage` cho trang nguồn.

Đường MCP dùng trang extension nội bộ để mở cổng Native Messaging sau thao tác cấp quyền. Manifest native host giới hạn origin theo ID extension cài đặt. MCP mở kho capture và inbox được cấu hình để trả evidence, còn kết quả duyệt được ghi trong Studio. [Chrome Native Messaging](https://developer.chrome.com/docs/extensions/develop/concepts/native-messaging) · [Bằng chứng triển khai](../workflow/tasks/REBUILD-LENS-MCP.md)

### 2.2. Vòng đời job

Các trạng thái chuẩn: `queued`, `running`, `waiting-permission`, `succeeded`, `failed`, `cancelled`, `interrupted`. `waiting-permission` chỉ có hướng dẫn UI, không giữ một request screenshot đang mở trong lúc người dùng đọc hộp quyền.

1. UI gửi request có ID; worker kiểm tra nguồn, payload, tài nguyên và khóa tác vụ.
2. Lưu job trước khi bắt đầu tác vụ; trả `{jobId}` nhanh cho công việc dài. Studio đọc `GET_JOB` để cập nhật tiến độ, không giữ response channel vô hạn.
3. Mỗi bước có checkpoint/heartbeat. Lease mặc định 30 giây, heartbeat khi tác vụ chạy không thưa hơn 5 giây; lease là chính sách của tool, không là bảo đảm Chrome giữ worker sống.
4. Chỉ có một job capture đang giữ khóa chụp toàn extension; khoảng cách hai screenshot tối thiểu 560 ms, kiểm tra lại tab/document/geometry ngay sau lúc chờ. `lastScreenshotAt` ở chrome.storage.session giữ throttle qua worker restart; đây là dữ liệu điều khiển riêng, không đi vào Capture/export.
5. Commit capture/resources/job trong transaction. `succeeded` chỉ được ghi khi dữ liệu đã lưu xong. Lỗi mở Studio sau đó không làm mất capture; UI mở lại bằng ID đã lưu.
6. Khi worker khởi động lại, job có lease hết hạn được đánh `interrupted`. Capture phải bắt đầu lại với token mới vì trang có thể đổi. Nhúng asset có thể tạo job mới từ capture gốc, tái dùng resource đã commit; không tự lặp permission prompt.
7. `CANCEL_JOB` đặt cờ hủy, hủy fetch đang chạy khi có thể và từ chối commit đến muộn. Screenshot API đã bắt đầu có thể không hủy được; kết quả của job đã hủy bị bỏ, full viewport bitmap được giải phóng.

Chrome có thể dừng service worker khi không hoạt động, nên biến global không là nguồn sự thật. Chính sách này dựa trên [vòng đời worker của Chrome](https://developer.chrome.com/docs/extensions/develop/concepts/service-workers/lifecycle), được đối chiếu ngày 2026-11-26; không dùng vòng ping giả để giữ worker sống vô hạn.

## 3. Dữ liệu, API/thông điệp và trách nhiệm module

### 3.1. Protocol đích

```json
{
  "protocolVersion": 1,
  "requestId": "UUID",
  "type": "GET_CAPTURE",
  "payload": {"captureId": "UUID"}
}
```

Response thành công: `{ok:true,requestId,data}`. Response lỗi: `{ok:false,requestId,error:{code,message,retryable,details}}`; `details` là object nhỏ đã lọc, không chứa snapshot, credential hoặc URL nhạy cảm. `protocolVersion` độc lập `Capture.schemaVersion`. Listener tương thích Chrome tối thiểu hiện tại dùng `sendResponse` và `return true` cho async; không mặc nhiên dựa vào Promise-return listener của browser mới. Message Chrome là JSON-serializable, không dùng runtime messaging để chuyển Blob. [Chrome Message passing](https://developer.chrome.com/docs/extensions/develop/concepts/messaging).

| Type | Payload chính | Kết quả `data` | Nguồn được phép |
|---|---|---|---|
| `START_PICK` | `intent: reference/candidate`, `referenceCaptureId?` | `jobId` | Popup/Studio |
| `COMPLETE_CAPTURE` | `jobId,token,snapshot` | `jobId` | Content script đã được cấp token, đúng main frame/document |
| `CAPTURE_PAGE` | Không; chế độ kế thừa để tham khảo | `jobId` | Popup; luôn giữ giới hạn ảnh viewport |
| `GET_JOB` | Chính xác một trong `jobId` hoặc `requestId` | Job hoặc receipt công khai; phục hồi khi response khởi tạo đã mất | UI extension |
| `CANCEL_JOB` | `jobId` | Job công khai | UI extension |
| `GET_CAPTURE` | `captureId` hoặc null để mở gần nhất | Metadata/normalized view; không Blob/data URL lớn | UI extension |
| `LIST_CAPTURES` | `cursor?,limit` | Tóm tắt, cursor; limit mặc định 20, tối đa 100 | UI extension |
| `OPEN_STUDIO` | `captureId?` | `tabId` | UI extension |
| `EMBED_ASSETS` | `captureId,assetIds?` | `jobId`; job trả ID capture dẫn xuất | Studio |
| `SAVE_MHTML` | `captureId` | `jobId`; attachment rời gắn capture | Studio |
| `CREATE_COMPARISON` | `reference,candidate,stateConfirmed,groupId?,groupRevision?,variantId?` | Comparison bất biến | Studio |
| `GET_COMPARISON`, `LIST_COMPARISONS` | `comparisonId` hoặc cursor/limit | Record hoặc danh sách | Studio |
| `SAVE_REVIEW` | `comparisonId,reportInput,supersedesReportId?` | ReviewReport mới chưa accepted | Studio |
| `ACCEPT_REVIEW` | `reportId,expectedContentHash,checklistConfirmation` | Report accepted mới | Studio, thao tác duyệt rõ |
| `DELETE_CAPTURE` | `captureId` | ID đã xóa hoặc `CAPTURE_IN_USE` | Studio |
| `DELETE_COMPARISON` | `comparisonId,deleteReviews` | Danh sách record đã xóa | Studio, UI trình bày phạm vi trước thao tác |

Export ZIP, đọc Blob, tính diff và render chạy ở Studio qua module nghiệp vụ dùng chung và repository IndexedDB cùng extension origin. Không thêm message nhận HTML để thực thi hoặc lệnh shell. Chương 13 mở rộng quản lý group sau M3; không biến message chưa đặc tả thành API có thể gọi tự do.

Payload `snapshot` từ content script tối đa 32 MiB JSON, tối đa 1.000 node; kiểm tra trước gửi và sau nhận. Binary ảnh/canvas được xử lý theo chương 06–07 và chuyển thành resource trước khi lưu record v2; chunking tự do không thuộc protocol bản đầu. Lệnh UI/job thông thường dưới 256 KiB; input review vượt giới hạn trả lỗi, không cắt chuỗi âm thầm. Giới hạn app nhỏ hơn giới hạn transport browser, không gọi chúng là hạn mức chính thức của Chrome.

Adapter chỉ giữ các message flat hiện có trong 0.1.0 cho UI nội bộ đang chuyển đổi; nó chuẩn hóa tại cửa vào rồi đi qua cùng validation/ủy quyền. Không chấp nhận `COMPLETE_CAPTURE` legacy không token từ một document không gắn job mới. Sau khi popup/content/Studio cập nhật đồng bộ, test legacy còn mục đích đọc dữ liệu cũ chứ không mở API kém an toàn.

### 3.2. Quyền và danh tính nguồn

- Ban đầu giữ `activeTab`, `scripting`, `storage`. Core capture chỉ nhận HTTP/HTTPS; candidate bản đầu giới hạn host `localhost`, `127.0.0.1`, `[::1]`, có port tùy dự án. URL `file:` từng được code nhận diện không là cam kết core và cần quyền file riêng nếu hỗ trợ sau này.
- Content script không được tin chỉ vì có `sender.id` đúng: kiểm tra job/token/tab/window/frame/document. UI sender phải đúng extension origin và trang UI được cho phép; không mở `externally_connectable` hoặc cầu nối page→worker.
- `permissions.request` gọi trực tiếp từ click xác nhận của UI với các origin chính xác đã hiển thị. Font mới phát hiện ở origin khác tạo bước xin quyền tiếp theo, không tự mở rộng sang mọi host. [Chrome Permissions](https://developer.chrome.com/docs/extensions/reference/api/permissions).
- Asset fetch dùng `credentials:'omit'`, `redirect:'error'`, `referrerPolicy:'no-referrer'`, timeout 12 giây, MIME/size gates chương 07. Quyền cho trang không tự thành quyền cho CDN; không đọc cookie hoặc dùng credential để lách tài nguyên bị chặn.
- `pageCapture` riêng, xin khi người dùng chủ động lưu MHTML toàn trang; attachment giữ riêng, không coi là capture cùng thời điểm. Không yêu cầu `debugger`, `webRequest`, `cookies` hoặc host access thường trực để triển khai core.

### 3.3. Protocol bổ sung phân tích trang và observation

Shape/limits/BrowserDocumentId/jobs/receipts/abort/recovery exact cho A1 ở [Audit protocol v1](contracts/audit-protocol-v1.md). Rollout chỉ audit; legacy capture token migration còn mở, không dùng PASS A1 để đóng toàn chương03.

Nhánh A dùng cùng envelope/receipts/errors ở mục 3.1, không dựa Capture stable và không tự cấp activeTab. Autorun chỉ từ site policy đã bật và quyền còn hiệu lực; manual scan một lần có thể dùng user invocation/activeTab mà không bật autorun cho site đó.

| Type mới | Payload chính | Kết quả / nguồn |
|---|---|---|
| SET_ANALYSIS_SITE | origin, enabled | UI đã xin permission từ click; worker kiểm quyền rồi register/unregister và cleanup |
| START_PAGE_ANALYSIS | tabId?, regionNodeKey? | Job scan thủ công từ UI, xác minh source tab; không tự bật site |
| ANALYSIS_HELLO | documentSessionId,generation,trigger,manualGrant? | Begin/retry một scan generation; worker suy mode từ policy hoặc grant UI, kiểm sender/document và trả job/token hoặc receipt |
| COMPLETE_ANALYSIS | jobId,token,analysisDraft | Script đúng binding, tối đa 1 MiB draft; giữ ephemeral, không auto mở Studio/lưu lịch sử |
| ABORT_ANALYSIS | jobId,token,reason | Content đúng binding báo terminal interruption/failure, không cấp quyền CANCEL_JOB chung; enum/ACK theo appendix |
| SAVE_ANALYSIS | ephemeralAnalysisId | UI chủ động lưu, trả RecordRef mới; không overwrite |
| START_OBSERVATION | analysisRef,targetNodeKeys,durationMs | UI rõ scope/lưu nguồn, 30s mặc định/60s tối đa, trả jobId |
| OBSERVATION_CHUNK | jobId,token,sequence,chunk | Content binding đúng, ack idempotent; 256 KiB/chunk và tổng 8 MiB |
| STOP_OBSERVATION | jobId,savePartial | UI; completed hoặc interrupted theo dữ liệu thực, CANCEL_JOB hủy dùng chung |
| MARK_OBSERVATION_CHECKPOINT | jobId,label,withImage | UI; PNG chỉ từ invocation hợp lệ trên active source tab, thiếu quyền giữ text/reason |
| GET_AUDIT_RECORD / LIST_AUDIT_RECORDS | kind,id hoặc cursor/limit | UI; kind analysis/observation/motion-assessment, metadata không Blob |
| DELETE_AUDIT_RECORD | kind,id | UI; ref/lease checks trước xóa, không cascade nguồn |
| SAVE_MOTION_ASSESSMENT | assessmentInput,supersedesRef? | UI; immutable draft/needs-evidence RecordRef, predecessor ID/hash cùng phiên tham chiếu |
| ACCEPT_MOTION_ASSESSMENT | id,expectedContentHash,scopeConfirmation | UI xác nhận; accepted-scoped record mới có sourceRef |

Job audit ghi analysisMode manual/autorun, expectedOrigin, browser documentId, documentSessionId, generation và trigger trong metadata private; không export grant/token. Manual START_PAGE_ANALYSIS chỉ từ UI hợp lệ tạo one-shot grant cho tab/document thật, gửi tới isolated bootstrap; ANALYSIS_HELLO có grant đúng nhận lại binding manual mà không yêu cầu bật site. HELLO tự phát không grant chỉ được autorun nếu policy và host permission còn hiệu lực. Không lấy mode/tab/origin do content tự khai làm quyền. Bootstrap chỉ đọc URL/origin phục vụ guard, chưa inventory/style trước authorization. MessageSender.documentId là opaque BrowserDocumentId theo appendix, giữ exact string/case và không ép UUID định dạng của tool; frameId=0 bắt buộc cho A1 trên browser đích; thiếu thì fail, không fallback bằng URL. [Chrome MessageSender](https://developer.chrome.com/docs/extensions/reference/api/runtime#type-MessageSender).

Mỗi scan có generation safe integer dương, trigger initial/mutation/resize/history/pageshow/resume/manual và job/token riêng. Autorun đề xuất generation kế tiếp; worker chỉ nhận đúng current+1, tự kiểm throttle/cap và commit counter trước cấp binding. Manual generation do START_PAGE_ANALYSIS giữ chỗ; HELLO chỉ khớp grant/document ấy. Retry cùng generation trả cùng binding đang chạy hoặc receipt đã kết thúc, không tạo job/lượt quét mới. Một scan active/document; không chồng scan để vượt budget. Worker giữ generation/counter/throttle private theo tab+documentId trong storage.session, chịu restart; không reset chỉ vì script gửi documentSessionId khác. Nếu không xác minh được trạng thái sau restart thì interrupted và cần rescan hợp lệ, không tự nhận late result. COMPLETE_ANALYSIS phải khớp collection.generation/trigger, job/token/tab/frame/document và current generation; kết quả cũ sau rescan/navigation/disable/revoke bị từ chối, không ghi đè ephemeral mới.

A1 chủ động dùng pattern scheme+hostname không ghi port, nên quyền/registration có thể bao phủ nhiều port; SitePolicy vẫn guard URL.origin chính xác. Không khẳng định Chrome không hỗ trợ pattern có port; [Chrome Match patterns](https://developer.chrome.com/docs/extensions/develop/concepts/match-patterns) hiện mô tả optional port. Nhiều origin cùng scheme/host dùng registrationId chung; reconcile registration theo tập origin enabled và quyền thực. Tắt một origin chỉ stop các document origin đó, không gỡ registration còn origin enabled khác cần dùng. allFrames false, ISOLATED và document_idle; không MAIN hooks/debugger/webRequest/tabCapture/recording toàn trang trong A1/A2. Permission revoke unregister và dừng script đã inject; tránh hiểu unregister sẽ tự tháo observer.

CaptureVisibleTab chỉ được gọi theo quyền thực của browser; host permission autorun riêng không tự đủ cho screenshot. Marker từ Studio ở tab khác không chứng minh user invocation của source tab; hướng dẫn bấm icon/command trên tab nguồn khi cần activeTab. Capture/marker chia sẻ cùng rate limiter lastScreenshotAt và tab/document guards, không có hai vòng chụp riêng vượt trần. Không tự lặp prompt hoặc xin all_urls để quay motion.

Token/job/document binding cho scan/observation tách dữ liệu user export, nội dung trang không được gửi lệnh quản trị qua window.postMessage. worker restart giữ checkpoint chunks đã commit, session interrupted nếu không xác minh được nối tiếp; rendererSessionId không đổi chỉ vì worker restart. CPU/time/node caps chương 14–16 là app policy, không cơ chế giữ worker sống vô hạn.

## 4. Trường hợp lỗi, giới hạn và phục hồi

| Mã/điều kiện | Hành vi | Phục hồi |
|---|---|---|
| `BAD_MESSAGE`, `UNSUPPORTED_PROTOCOL` | Từ chối trước tác vụ, không log payload thô | UI cùng phiên bản, sửa request |
| `UNAUTHORIZED_SENDER`, `STALE_DOCUMENT` | Không chụp/lưu; token cũ mất hiệu lực | Bắt đầu picker lại ở đúng trang |
| `CAPTURE_BUSY` | Trả job đang chạy, không chụp song song | Mở tiến độ, chờ hoặc hủy |
| `PERMISSION_DENIED`, `PERMISSION_REVOKED` | Job nhúng không có thêm quyền; capture gốc nguyên vẹn | Xem có giới hạn hoặc xin lại từ click |
| `JOB_INTERRUPTED`, `JOB_CANCELLED` | Không tự nâng thành succeeded; late result không commit | Job mới từ đầu vào ổn định |
| `STORAGE_LIMIT`, `DB_BLOCKED` | Không thông báo đã lưu; baseline không bị dọn để giấu lỗi | Đóng tab giữ DB cũ, xuất/xóa dữ liệu chủ động, thử lại |
| `CONTENT_CHANGED` | Không nhận là capture ổn định; cùng document/root còn đọc được chỉ lưu có nhãn chẩn đoán/tham khảo theo chương 06 | Chụp lại để so hợp lệ |
| `TAB_CHANGED`, `STALE_DOCUMENT` khi tab/document/root mất | Dừng capture, bỏ full screenshot tạm, không ghép bằng chứng pha nguồn | Chụp lại |
| `REQUEST_REPLAY` | Cùng requestId/type/payload trả kết quả/job đã lưu; payload khác cùng ID trả lỗi | UI tạo ID mới khi thực sự là thao tác mới |

Receipt request được lưu cùng job hoặc record tạo ra; lệnh đọc có thể chạy lại. Giữ receipt 24 giờ rồi dọn nếu không có job đang chạy; không tự thực hiện lại một lệnh tạo chỉ vì response channel đã mất. UI hỏi `GET_JOB` hoặc tra requestId trước khi retry.

## 5. Test case, bằng chứng và tiêu chí hoàn thành

Các test dưới đây là dự kiến, **chưa chạy**. Các guard mô phỏng trong bộ 11 test cũ không thay thế chúng.

| ID | Yêu cầu | Tình huống | Kết quả mong muốn | Bằng chứng |
|---|---|---|---|---|
| 03-TC-01 | 03-REQ-01/02 | Message từ iframe/trang nguồn, sai token/document, protocol lạ | Bị từ chối, không tạo capture | Integration + E2E sender |
| 03-TC-02 | 03-REQ-02 | Gửi hai lần cùng requestId, sau đó đổi payload với ID cũ | Một record/job; payload khác bị lỗi | DB/worker integration |
| 03-TC-03 | 03-REQ-03 | Đóng popup, dừng worker giữa các bước, mở lại Studio | Job interrupted hoặc succeeded đã commit; không báo thành công giả | E2E worker restart |
| 03-TC-04 | 03-REQ-03 | Hai tab bắt đầu capture, hủy rồi gửi kết quả muộn | Một lease; late result bị bỏ | E2E + log đã lọc |
| 03-TC-05 | 03-REQ-04 | Từ chối/thu hồi host permission, CDN font khác origin | Không fetch khi chưa có quyền, UI xin đúng origin từ click | Chrome thủ công + network |
| 03-TC-06 | 03-REQ-05 | Trang có script/HTML độc hại trong text hoặc URL | UI/replay không thực thi; không phát request lạ | Browser/CSP/network |
| 03-TC-07 | 03-REQ-03 | Retry gần giới hạn screenshot và đổi trang trong lúc chờ | Throttle và guard đúng, không chụp sai tab | E2E timestamp + ảnh |
| 03-TC-08 | 03-REQ-01/04 | Site chưa bật, manual grant đúng/sai, HELLO tự phát | Manual một lần không bật autorun; grant sai hoặc unsolicited bị chặn | Worker + Chrome invocation |
| 03-TC-09 | 03-REQ-02/03 | HELLO retry/generation gap, late COMPLETE, worker restart | Không thêm lượt/trộn document hoặc ghi đè result mới | Integration + extension E2E |
| 03-TC-10 | 03-REQ-04 | Hai port dùng chung registration, tắt/revoke một nguồn | Origin guard đúng; không tắt nhầm nguồn khác khi chỉ disable app policy | Chrome registration/teardown |

Hoàn thành khi các đường message đều có sender/payload validation, các tác vụ dài có receipt/lease/checkpoint, và có bằng chứng chạy với quyền thật theo chương 12. Không cần thêm framework để đạt các tiêu chí này.

## 6. Công việc triển khai cùng phụ thuộc

| ID | Công việc | Phụ thuộc | Kết quả | Trạng thái |
|---|---|---|---|---|
| 03-WORK-01 | Tách router/validator và protocol adapter | 04 contracts | Lệnh có kiểu dữ liệu và lỗi thống nhất | Chưa bắt đầu |
| 03-WORK-02 | Repository job/receipt, capture lease và token | 04 DB | Restart/cancel/idempotency có test | Chưa bắt đầu |
| 03-WORK-03 | Kết nối quyền UI với fetch và progress | 02, 07, 08 | Grant/deny/revoke có đường tiếp tục | Chưa bắt đầu |
| 03-WORK-04 | Củng cố inert rendering và sender boundary | 05, 08 | Security/E2E evidence | Chưa bắt đầu |
| 03-WORK-05 | Audit protocol/site policy/registration/HELLO và sender/job binding cho A1 | 03-WORK-01/02, 04-WORK-06/07 | Grant/deny/revoke/origin/restart có evidence; chia task theo workflow | Chưa bắt đầu |
| 03-WORK-06 | Observation chunk/stop/cancel/checkpoint protocol cho A2 | 03-WORK-05, 16 | Sequence/budget/interrupted và screenshot invocation đúng | Chưa bắt đầu |

### Lịch sử thay đổi

| Ngày | Phiên bản | Thay đổi | Ảnh hưởng |
|---|---|---|---|
| 2026-11-26 | 0.1 | Đặc tả kiến trúc, protocol và job đích | Nguồn tham chiếu cho chương 02, 04–13 |
| 2026-11-26 | 0.2 | Đặc tả đăng ký script theo website, giao thức analysis/observation và quyền checkpoint | Làm nền cho chương 14–18 và DB v3 |
| 2026-11-26 | 0.3 | Bổ sung WORK audit A1/A2 và nối workflow chia task/check/failure routing | Không đổi hợp đồng; task board tại ../workflow/TASKS.md |
| 2026-11-26 | 0.4 | Review A1: tách manual grant/autorun, scan generations và registration theo host | Đầu vào PROTO/SITE/SCAN; chưa triển khai runtime |

- 2026-11-26 v0.5: review A1 exact audit protocol, BrowserDocumentId qua API thật, ABORT/leases/crash ordering và rollout audit-only; không xác nhận legacy token migration hoặc runtime đã đạt.
