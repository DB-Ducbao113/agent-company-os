# SDD 04 — Hợp đồng dữ liệu và lưu trữ

| Thuộc tính | Giá trị |
|---|---|
| Phiên bản | 0.8 |
| Trạng thái tài liệu | Bản thảo chi tiết; nguồn chuẩn của tên trường và trạng thái trong bộ SDD |
| Trạng thái triển khai | Capture v2 dùng các store DB v3, schema v1 tiếp tục đọc/xuất. Xem phạm vi kiểm tại [M1-CAPTURE-V2](../workflow/tasks/M1-CAPTURE-V2.md). |
| Cập nhật | 2026-11-27, Asia/Bangkok |
| Mốc | M0 và nền A1–A3; nhóm responsive chỉ được dùng từ M4 |
| Phụ thuộc | [01](01-product-and-success-criteria.md), [02](02-user-flow.md), [03](03-architecture-and-permissions.md) |
| Bằng chứng | Migration39/39, PageAnalysis13/13, repository61/61, source guards45/45 và quota/GC13/13 trên schema hiện hành |

## 1. Mục tiêu, phạm vi và hiện trạng

[capture.js](../../extension/capture.js) tạo `schemaVersion:1`, gồm DOM/CSS, ảnh dạng data URL và dữ liệu render. [db.js](../../extension/db.js) mở database `rebuild-lens-v1` version 1 với store `captures`, ghi theo `id` và dọn giữ 5 bản gần nhất. Đây là hiện trạng; bất biến, resource riêng, comparison và review bên dưới là yêu cầu mới.

| ID | Yêu cầu | Kết quả |
|---|---|---|
| 04-REQ-01 | Capture mới có version, validation và danh tính nội dung | Không nhận dữ liệu hỏng/phiên bản chưa hỗ trợ như snapshot hợp lệ |
| 04-REQ-02 | Bằng chứng đã lưu bất biến | Nhúng/chỉnh bằng chứng tạo ID mới; review cũ truy lại đúng ảnh |
| 04-REQ-03 | Đọc được v1 mà không đoán metadata | Mở/xuất dữ liệu cũ; điều kiện thiếu vẫn unknown |
| 04-REQ-04 | Blob tách khỏi message và JSON metadata | Dedupe theo byte; resource thiếu/hash sai bị phát hiện |
| 04-REQ-05 | Dọn/xóa không phá tham chiếu đang dùng | Baseline, comparison, review và group được bảo vệ |
| 04-REQ-06 | Review và nhóm có lịch sử rõ | Nội dung được duyệt không bị thay ngầm bởi sửa sau đó |

## 2. Hành vi mong muốn và luồng xử lý

### 2.1. Tạo snapshot và định danh

1. Validator kiểm tra dữ liệu thu được, giới hạn và sanitization theo chương 05–07.
2. Tính SHA-256 cho byte PNG/asset; mỗi resource có ID là 64 ký tự hex chữ thường của digest, không tiền tố.
3. Tạo Capture v2, tham chiếu resource bằng ID; dữ liệu lớn không được trả qua message UI.
4. Tính `contentHash` của public projection theo quy tắc ở mục 3.1. Ghi resources mới, capture và trạng thái job thành công trong cùng transaction. Nếu transaction lỗi, không để capture hoàn tất giả.
5. Tác vụ nhúng giữ snapshot gốc, tạo capture dẫn xuất có ID/hash mới và `derivedFromId` trỏ về bản trước. Không tự đổi baseline đang chọn; UI mời người dùng chọn bản dẫn xuất.

Job nhúng dài được phép checkpoint resource đã xác minh trong transaction resource+job riêng, với job pin các resource đó. Transaction cuối công bố Capture và succeeded cùng nhau, tham chiếu byte đã kiểm; thất bại/hủy không công bố capture dở dang, checkpoint mồ côi được GC sau khi job kết thúc. Không giữ transaction IndexedDB mở qua network await.

Resource và Capture bất biến sau commit. Thông tin tạm của UI, source tab binding và MHTML lưu sau capture được giữ ngoài public snapshot. Chụp lại một trang tạo capture mới, kể cả URL và kích thước không đổi.

### 2.2. Đọc v1 và migration

- Giữ tên database `rebuild-lens-v1`; nâng **DB version 2** để thêm store, không đổi tên và làm mất khả năng tìm dữ liệu cũ.
- `onupgradeneeded` chỉ tạo store/index còn thiếu. Không fetch, hash toàn bộ tài nguyên hay rewrite capture v1 trong transaction upgrade.
- Shape/limits/hash/resource binding của legacy read-only view được chốt tại [Legacy CaptureView v1](contracts/legacy-capture-view-v1.md); đây là profile normative cho adapter, không là Capture schema2.
- Đọc v1 qua `normalizeLegacyCapture`: trả read-only view có nhãn legacy, giữ metadata thực có; `environment`, readiness hoặc zoom thiếu là null/unknown. Không ghi `schemaVersion:2` vào record cũ.
- Adapter tính `CaptureView.contentHash` cho tham chiếu legacy từ canonical public metadata v1 cộng digest byte screenshot/asset thực sự decode được; đây là hash của view đọc được, không phải bằng chứng environment mới. Không ghi hash hoặc resourceId mới ngược vào record v1; capture.json legacy giữ schema gốc, assets manifest/brief ghi hash của view và mapping byte riêng. Thiếu ảnh được ghi rõ, resource khai có nhưng hỏng là integrity error.
- Xem/xuất v1 dùng nhánh legacy của exporter. Nhúng từ v1 có thể tạo v2 dẫn xuất nhưng giữ readiness/environment chưa xác định; v2 dẫn xuất đó vẫn chỉ xem tham khảo, không có đường tự nâng thành comparable. Muốn có bằng chứng mới phải capture lại.
- Data URL cũ được decode có giới hạn khi cần xem/xuất, không phải tải mạng. Record v1 hỏng được báo riêng; các record khác vẫn đọc được.
- Có tab giữ connection cũ: nhận `versionchange` thì đóng connection, báo reload. Upgrade bị chặn không reset hoặc xóa database.

### 2.3. Retention và xóa

Giữ tự động tối đa **5 capture không có tham chiếu**, mới nhất theo `createdAt`; capture đang được comparison, group bất kỳ revision, `PageAnalysis.captureRefs`, tác vụ chưa kết thúc hoặc `uiDrafts` chọn làm nguồn/baseline tham chiếu được loại khỏi tập dọn. Job và draft nhánh audit cũng tham gia kiểm tra này. Mở cùng một capture không tạo bản sao.

`DELETE_CAPTURE` từ chối `CAPTURE_IN_USE` kèm danh sách ID và loại record/job/draft tham chiếu, kể cả analysis đã lưu. Người dùng phải chủ động bỏ lựa chọn hoặc xóa record phụ thuộc được phép xóa; không tự gỡ `captureRefs` khỏi analysis bất biến. Xóa comparison có report cần UI liệt kê và lựa chọn `deleteReviews:true`. Xóa report/cặp/analysis không tự xóa capture. Xóa group không xóa capture/cặp/report.

Giới hạn lưu local đích: **256 MiB resource nhị phân duy nhất**, gồm screenshot, asset và attachment MHTML, đồng thời tuân quota thực tế browser nếu nhỏ hơn. Khi thiếu chỗ, chỉ dọn unreferenced theo chính sách; nếu vẫn thiếu trả `STORAGE_LIMIT`, không hy sinh baseline. Kiểm tra quota trước ghi là dự báo; lỗi transaction vẫn là quyết định cuối. Resource chỉ được GC khi không còn capture, attachment, `ObservationSession.checkpoints[].resourceId`, job chưa kết thúc hoặc draft giữ nguồn tham chiếu. Các job/draft audit cũng pin PNG tạm trước khi commit session. Serialize GC với các thao tác ghi/xóa; kiểm và ghi source refs cùng transaction readwrite trên các store liên quan để GC/delete không chen giữa validate và commit.

## 3. Dữ liệu, API/thông điệp và trách nhiệm module

### 3.1. Quy tắc chung và hash

ID record mới là UUID. Tham chiếu capture legacy giữ ID opaque hợp lệ của nguồn, không tự thay bằng UUID; profile CaptureId trong appendix A1 chốt giới hạn khi đưa vào audit refs. Thời gian là ISO-8601 UTC, UI hiển thị theo locale/timezone của người dùng. Số geometry phải hữu hạn, giữ phần thập phân và tọa độ âm; chiều rộng/chiều cao không âm, ảnh cần chiều lớn hơn 0. Trường chưa biết là `null`, không tự thay bằng 0, chuỗi rỗng hoặc giá trị máy hiện tại. Text là UTF-8, không là HTML đáng tin.

`canonical(value)` đệ quy sort key theo UTF-16 code unit và serialize trực tiếp từng key/value, giữ thứ tự array, không whitespace/Unicode normalization/localeCompare. Không dựng object trung gian rồi JSON.stringify vì numeric-like keys có thể bị đổi thứ tự; key `10` phải trước `2`. Scalar dùng biểu diễn JSON chuẩn, -0 thành 0. Chỉ nhận JSON hữu hạn/an toàn, không getter/toJSON/custom prototype/undefined/function/cycle. Profile và giới hạn audit cụ thể ở [PageAnalysis v1](contracts/page-analysis-v1.md). `contentHash = SHA256(UTF8(canonical(publicRecordWithoutContentHash)))`, hex chữ thường. `publicRecord` gồm metadata, nodes/styles, recipe và ID resource; byte resource được ràng buộc qua digest của chúng.

Public projection loại `html` preview, `rawHtml`/`replaySource`, sourceTabId/windowId, job token, Blob/data URL và dữ liệu UI. Replay được sinh từ dữ liệu đã làm sạch; HTML preview không là trường bí mật bị hash rồi làm exporter không kiểm tra được. Resource được xác minh lại khi đọc lần đầu trong phiên; cache kiểm tra chỉ dùng cho cùng ID/byte, không che một resource đã thay hoặc hỏng.

Tham chiếu data/blob trong attrs/styles/css public được thay bằng marker `rl-asset:<assetId>` và Asset.resourceId, không nhét base64 vào JSON v2. Marker chỉ là dữ liệu, renderer phải resolve qua asset map rồi mới tạo data URL an toàn; không là scheme được phép tải. URL nguồn HTTP(S) đã lọc có thể giữ để provenance. Export JSON của v2 dùng đúng projection đã hash; preview data URLs chỉ xuất trong replay.html hoặc file tài nguyên.

### 3.2. Capture v2

| Trường | Kiểu/nội dung bắt buộc |
|---|---|
| `schemaVersion`, `id`, `contentHash`, `createdAt` | `2`, UUID, SHA-256 public projection, thời điểm tạo record snapshot; ảnh có thời điểm riêng ở readiness.observations.screenshotAt |
| `derivedFromId` | UUID hoặc null; nhúng/chuẩn hóa dẫn xuất không xóa bản cha |
| `title`, `url` | Text và URL đã lọc userinfo/query/hash nhạy cảm; không là khóa nhận diện section |
| `viewport` | `{width,height,dpr,scrollX,scrollY,visualViewport}`; giữ ý nghĩa v1; visualViewport object hoặc null |
| `environment` | Object mục 3.3; v1 thiếu thông tin giữ unknown |
| `selection` | `{mode,tag,rect,nodeCount}`; `mode` là `element` hoặc `page`, rect đầy đủ theo viewport CSS |
| `readiness` | Object mục 3.4 |
| `screenshot` | Object mục 3.5, hoặc null nếu chỉ có dữ liệu chẩn đoán/legacy |
| `nodes`, `ancestors` | Mảng theo mục 3.6; không chứa event handler hoặc form values |
| `assets`, `fontFaces`, `stylesheets` | Asset mục 3.7; font-face và URL stylesheet đã lọc; không khẳng định mọi rule đều đọc được |
| `replay` | `{width,height,mode:'frozen-computed-style',background}`; số đo layout, không dùng thay reference |
| `css`, `tokens`, `metrics`, `warnings` | CSS đã làm sạch, thống kê đo được, số lượng/byte và warning mục 3.8 |

`html`/`replaySource` dùng nội bộ nếu cần tương thích renderer được giữ dưới record private, loại khỏi public projection và export. `replaySource` phải là bản sao đã lọc, không phải HTML nguyên bản thực thi được. Source live binding chỉ ở `chrome.storage.session`; không lưu cookie/localStorage hay response header của trang.

Capture dẫn xuất có createdAt mới nhưng giữ nguyên screenshotAt, observation, geometry và environment của bằng chứng gốc; không gán lần nhúng muộn thành thời điểm chụp mới. UI hiển thị riêng thời điểm ảnh và thời điểm tạo dẫn xuất. Pointer capture gần nhất ở chrome.storage.local chỉ là tiện ích sau commit: lỗi cập nhật pointer không làm rollback ảnh đã lưu; đọc lại có thể tìm newest record hợp lệ.

Worker lưu Crop PNG và tài nguyên nhúng dưới dạng Blob có SHA-256, cùng giao dịch với Capture v2. Studio đọc snapshot và byte tham chiếu trong một transaction chỉ đọc, sau đó kiểm digest trước khi render. Template riêng giữ marker tài nguyên và URL HTTP(S) phục vụ thao tác nhúng lại theo quyền. CaptureRef dùng SHA-256 của record công khai. Token, binding tab/document và template riêng không có trong ZIP. GET_CAPTURE v2 trả projection, còn Studio đọc Blob từ IndexedDB.

### 3.3. Environment và điều kiện so

| Field | Nguồn và quy tắc |
|---|---|
| `browserFamily` | `chrome`, `chromium`, `edge` hoặc null; ghi từ browser environment xác minh được, không suy từ tên file ZIP |
| `browserMajor` | Số phiên bản major hoặc null; full patch chỉ là chẩn đoán nếu API cung cấp |
| `osFamily` | `windows`, `macos`, `linux`, `chromeos` hoặc null; không giả định có OS patch từ UA đã giảm thông tin |
| `rendererSessionId` | UUID do extension tạo một lần trong `chrome.storage.session` của phiên browser; worker restart giữ ID, phiên browser mới đổi ID |
| `zoomFactor` | `chrome.tabs.getZoom` cho tab nguồn, số dương hoặc null |
| `colorScheme`, `reducedMotion`, `locale` | Giá trị media/locale đang quan sát; lần lượt `light/dark`, `reduce/no-preference`, language tag hoặc null |

Same `rendererSessionId` cùng browser family/major, OS family và các thông số khác là bằng chứng cùng môi trường runtime cục bộ; không yêu cầu tool đoán OS patch. ID khác/thiếu làm cặp chỉ tham khảo trong bản đầu, dù người dùng nghĩ hai máy trông giống nhau. Không mang session ID của bản gốc gán cho bản dựng mới. Session ID không phải tài khoản hay thiết bị theo dõi lâu dài.

### 3.4. Readiness

```text
readiness = {
  status: stable | uncertain | changed,
  fonts: ready | timeout | unavailable,
  images: {total, decoded, failed, timedOut},
  observations: {
    startedAt, snapshotAt, screenshotAt,
    rootRects: [Rect, ...],
    mutationObserved, geometryChanged, viewportChanged,
    scrollChanged, dynamicContentDetected
  }
}
```

`stable` là không phát hiện thay đổi trong cửa sổ quan sát của chương 06, không bảo đảm trang đóng băng tuyệt đối. Không đủ quan sát/timeouts là `uncertain`; phát hiện thay đổi là `changed`, chỉ dùng chẩn đoán/tham khảo. Sai document/tab/root bị thay thế làm job fail, không ghép vào capture thành công. Không có API nào được dùng để ghi `ready` cho font chưa được quan sát.

### 3.5. Screenshot

| Field | Ý nghĩa |
|---|---|
| `resourceId` | Digest của PNG **crop**, hoặc null; không lưu full viewport bitmap lâu dài |
| `bitmapWidth`, `bitmapHeight` | Kích thước bitmap viewport thật trước crop; giữ nghĩa v1 |
| `scaleX`, `scaleY` | bitmap viewport width/viewport CSS width và tương tự height; không mặc định bằng DPR |
| `clipCss` | `{x,y,width,height}` giao selection với viewport, tọa độ theo viewport CSS |
| `partial` | Boolean selection không nằm trọn viewport, không đại diện kiểm tra bị vật khác che |
| `cropBitmapWidth`, `cropBitmapHeight` | Kích thước PNG crop thực; dùng xác minh resource khi decode |

Nằm hoàn toàn ngoài viewport thì không tạo PNG giả. Dữ liệu chẩn đoán/legacy thiếu ảnh có thể xem và xuất có nhãn; không đạt điều kiện comparable. Không xuất `fullDataUrl` hoặc nhân đôi `cropDataUrl` trong metadata.

### 3.6. Node và ancestor

Node có `id` nội bộ, `parentId`, `tag`, `rect`, `styles`, `attrs` đã whitelist, `text` tĩnh nếu có, `assetIds`, `pseudos` và `scroll` nếu đọc được. `text` chỉ có ở vị trí leaf/text-run để không nhân đôi toàn bộ text của descendant; thứ tự `nodes` là preorder. Parent null duy nhất ở root; ID không là selector bền vững xuyên capture. Inline SVG giữ namespace và thuộc tính an toàn cần render.

`pseudos` là map `before/after/marker` tới `{content,styles}` khi đọc được; không tạo rect giả. `styles` giữ computed property/value đã đo, không ép ra breakpoint/selector gốc. Ancestor tối đa 8 cấp gần nhất: tag, rect và style layout/containing-block/inheritance được chọn; nếu còn ancestor chưa thu thì cảnh báo. Không lấy sibling text ngoài selection.

### 3.7. Asset và Resource

`Asset = {id,kind,url,sourceType,status,resourceId,mime,bytes,fetchedAt,reason,nodeIds,fontFaceIndexes}`. `kind`: `image`, `font`, `svg`, `canvas`, `stylesheet`; trường quan hệ là mảng có thể rỗng. `sourceType`: `http`, `data`, `blob`, `inline`; url chỉ chứa HTTP(S) đã lọc hoặc null, không giữ payload data URL/blob token trong public record. `fetchedAt` là ISO time đọc byte hoặc null, không chứng minh byte tải muộn đúng byte đã hiển thị ở screenshot. Inline SVG nằm trong nodes không buộc tạo file riêng. `status`: `embedded`, `external`, `missing`, `blocked`. Chỉ `embedded` có `resourceId` và số byte được xác minh; không đoán MIME/byte khi chưa đọc. `external` là biết nguồn nhưng chưa lấy, không bảo đảm offline.

Mã `reason` chuẩn ban đầu: `permission-denied`, `permission-revoked`, `sensitive-url`, `unsupported-scheme`, `fetch-failed`, `http-error`, `timeout`, `asset-too-large`, `pack-limit`, `mime-rejected`, `blob-unavailable`, `resource-missing`, `hash-mismatch`, `unknown`. HTTP status quan sát được để trong warning chi tiết đã lọc; lỗi TypeError chung không được tự gọi là chắc chắn do redirect/CORS.

`Resource = {id,mime,bytes,blob,createdAt}`: ID là SHA-256 byte thực. MIME là loại kiểm tra được theo chương 07; hash giống nhưng MIME khai báo khác không tự làm một blob thành kiểu có thể thực thi. Không thay resource đã có ID bằng nội dung mới.

### 3.8. Warning, Comparison và ReviewReport

Warning: `{code,severity,message,nodeId?,assetId?}`; `severity` là `info`, `warning`, `error`. Message là text, không HTML. Các mã ngoài danh sách đã biết vẫn hiển thị dưới dạng warning chưa nhận diện, không bỏ âm thầm.

```text
CaptureRef = {captureId, contentHash}
Comparison = {
  schemaVersion: 1, id, createdAt, contentHash,
  reference: CaptureRef, candidate: CaptureRef,
  status: comparable | reference-only | invalid,
  reasons: [code, ...], stateConfirmed: boolean,
  recipe: {algorithmVersion: "pixel-rgb-v1", threshold: 16,
           alignment: "top-left", canvas: "union", alphaBackground: "#ffffff"},
  groupId: UUID | null, groupRevision: integer | null, variantId: UUID | null
}
```

Comparison bất biến. `invalid`: thiếu/hỏng resource, sai reference hash hoặc không đọc được capture. `reference-only`: đọc được ảnh nhưng không đủ điều kiện môi trường/readiness/phạm vi. `comparable`: đủ quy tắc chương 10, không có nghĩa ảnh đã giống hoặc người dùng đã duyệt. Hai section khác width/height vẫn có thể comparable.

Studio tính `analysis` xác định từ pair/recipe theo chương 10: `{algorithmVersion,width,height,unionPixelCount,changedPixelCount,changedPixelRatio,meanAbsoluteError}` và ảnh overlay/diff. Analysis là đầu ra dẫn xuất, không trường có thể sửa của Comparison; có thể tính lại từ input bất biến bằng đúng version đã lưu. Gói sửa xuất `comparison.json = {schemaVersion:1,comparison,analysis}`; khi không comparable, `analysis:null` và giữ reasons. Không dùng kết quả UI fit-zoom làm analysis.

```text
ReviewReport = {
  schemaVersion: 1, id, createdAt, contentHash, comparisonId,
  supersedesReportId: UUID | null,
  status: draft | needs-changes | accepted,
  issues: [Issue, ...], checklist: [ChecklistItem, ...], notes,
  acceptance: null | {actor: "local-user", acceptedAt,
    sourceReportId, sourceReportHash, comparisonHash,
    localRunConfirmed: true, editableCodeConfirmed: true}
}
Issue = {id,category,severity,status,description,expected,observed,rect,notes}
```

Category: `layout`, `typography`, `asset`, `spacing`, `detail`, `state`. Severity: `blocker`, `major`, `minor`. Issue status: `open`, `resolved`, `accepted`; chỉ minor được chấp nhận với lý do. `rect` là null hoặc `{x,y,width,height,coordinateSpace:"comparison-css"}` tính từ gốc canvas union, chia native pixel theo scale thực. Chỉ cho tạo rect khi cặp comparable; cặp tham khảo ghi text.

Checklist item: `{id,state,notes}`, ID VIS-01…VIS-06; state `todo`, `pass`, `fail`, `not-applicable`; not-applicable cần lý do. REB-01 được người dùng xác nhận ở acceptance, extension không tuyên bố đã đọc và chạy dự án React.

Mỗi `SAVE_REVIEW` tạo record ID/hash mới `draft` hoặc `needs-changes`. `ACCEPT_REVIEW` xác minh hash và điều kiện, tạo record accepted mới trỏ source report; không đổi record nguồn. Chỉnh sau duyệt tạo successor draft mới, giữ báo cáo accepted cũ nguyên vẹn. Metadata chấp nhận không mang nghĩa người dùng có tài khoản hoặc chữ ký số pháp lý.

### 3.9. CaptureGroup, chỉ M4

```text
CaptureGroup = {
  schemaVersion: 1, id, revision, createdAt, label, notes,
  variants: [{id,label,viewport:{width,height},stateLabel,preparationNotes,
              required,reference:CaptureRef}]
}
```

Mỗi lần sửa nhóm ghi revision mới bất biến; key `[id,revision]`, không sửa revision đã được comparison dùng. Mỗi variant có đúng một reference đang dùng; đổi reference là revision mới. Candidate thuộc Comparison gắn `groupId/groupRevision/variantId`, không nhập vai bản gốc. Không cho hai variant trùng width/height/stateLabel trong cùng revision; muốn khác nội dung trạng thái phải đặt nhãn khác có nghĩa.

Nhóm chỉ chứa liên kết tổ chức; không thêm nhãn vào Capture. Tổng hợp review theo **revision nhóm hiện tại** và các variant required, không lấy trung bình pixel. Lịch sử nhóm giữ được baseline đã thay. Chương 13 quy định UI và gói xuất nhóm.

### 3.10. Store và repository

Private Job/Receipt và transaction/recovery của nhánh A1 theo [Audit protocol v1](contracts/audit-protocol-v1.md); schema/legacy adapter ở các mục khác giữ nguyên.

| Store DB version 2 | Key | Nội dung |
|---|---|---|
| `captures` | `id` | Record v1 giữ nguyên hoặc v2 bất biến; index createdAt |
| `resources` | `id` | Blob theo digest |
| `comparisons` | `id` | Pair/recipe/eligibility bất biến |
| `reviews` | `id` | Các report bất biến, index comparisonId |
| `jobs` | `id` | State/lease/progress/result/error, không chứa secret hoặc full bitmap |
| `receipts` | `requestId` | Loại request, payload hash, job/result ID; retention 24 giờ |
| `uiDrafts` | `id` | Lựa chọn baseline và review chưa bấm lưu; mutable, không được gọi là report đã duyệt |
| `attachments` | `id` | `{captureId,resourceId,kind:'mhtml',createdAt,scope:'whole-page'}`; không sửa Capture |
| `groups` | `[id,revision]` | CaptureGroup bất biến trong DB v3. Dọn nguồn kiểm refs ở mọi revision còn lưu. |

Hàm repository đích: `getCaptureView`, `listCaptures`, `commitCapture`, `readResource`, `createComparison`, `saveReview`, `acceptReview`, `deleteCapture`, `deleteComparison`, `pruneUnreferenced`, `saveGroupRevision`. Router message tại chương 03 gọi cùng use-case, không viết vòng validation thứ hai khác nghĩa.

### 3.11. Hợp đồng phân tích media/motion/3D — nhánh A

RepositoryprimitiveA1 có hợp đồng normative riêng tại [Analysis repository v1](contracts/analysis-repository-v1.md)0.2: snapshotID/time/hash do worker cấp, DAO verify bấtbiến/refclosure, finaltransaction rawfence, Summary/livekeyset/errors/bounds. DATA003 repositoryprimitive đã PASS61checks theo [task receipt](../workflow/tasks/A1-DATA-003.md); retention/legacyoverwrite/pruneguards vẫnDATA004 trước productionSave.

DATA004 theo [source guards v1](contracts/source-guards-v1.md) và [storage quota v1](contracts/storage-quota-v1.md). Capture overwrite/delete/prune và analysis delete/retention có 45 kiểm tra native. Quota 64 MiB cho Save PageAnalysis, quota Blob 256 MiB và GC có 13 kiểm tra native. Capture v2 mở rộng graph để giữ PNG, asset và bản cha. Các store chưa có validator và active jobs/drafts giữ vai trò chặn thao tác phá hủy.

Các hợp đồng mới thuộc chương 14–18, không sửa nghĩa Capture schema v2 hoặc static Comparison/ReviewReport. ID/hash/public projection dùng quy tắc chung mục 3.1. Field mới chưa có trong prototype, không tự backfill audit từ ảnh cũ.

```text
RecordRef = {id, contentHash}
EvidenceRef = {source: self | observation, sourceId: UUID | null, evidenceId}
Evidence = {id, nodeKey: string | null, tMs: number | null,
  api, property, value, unit: string | null,
  dataPointer: string | null, limitations: [code, ...]}
DesignFinding = {id, regionId: string | null, nodeKeys: [string, ...],
  kind, claim, tier: measured | observed | inferred | unknown,
  evidenceRefs: [EvidenceRef, ...], counterEvidenceRefs: [EvidenceRef, ...],
  limitations: [code, ...], methodVersion}
RebuildRecommendation = {id, ruleId, ruleVersion, regionId: string | null,
  findingIds: [string, ...], technique, summary, parameters,
  assumptions: [text, ...], missingInputs: [text, ...],
  alternatives: [text, ...], validationSteps: [text, ...]}
PageAnalysis = {schemaVersion: 1, id, contentHash, createdAt,
  derivedFromId: UUID | null, documentSessionId, url, environment,
  scope, collection, coverage, regions, evidence: [Evidence, ...],
  findings: [DesignFinding, ...], recommendations: [RebuildRecommendation, ...],
  observationRefs: [RecordRef, ...], captureRefs: [CaptureRef, ...],
  detectorVersion, ruleVersion}
```

Profile A1 exact/closed shapes, collection timestamps/generation/work budget, local refs, strict projection, codec và URL/property policy được chốt tại [PageAnalysis v1](contracts/page-analysis-v1.md); đây là phần normative của chương này cho A1-DATA-001. A1 dùng observationRefs rỗng, dataPointer null và tier measured/inferred/unknown; observed/external observation thuộc A2. Pure validator kiểm shape/local refs/hash; repository mới kiểm nguồn DB, detector/rules mới kiểm semantic claim. Không gọi PASS một lớp là PASS lớp còn lại.

scope là `{mode:'page-inventory'|'selected-region',regionNodeKey:null|string}`. coverage ghi mainFrameOnly, visitedElements, styledElements, skippedCandidates, boundaries, limitedReasons và observedViewport. Boundary chỉ tag/frame metadata đã lọc và lý do chưa đọc; không chứa HTML/text iframe. Không có coverage toàn trang khi scanner đạt budget hoặc không đọc shadow/iframe.

Region là `{id,nodeKey,role,rect,nodeKeys,limitations}`: role lấy semantic tag hoặc nhãn suy luận có tier trong finding, không tên component React gốc. Trong một documentSessionId, nodeKey sinh bằng WeakMap cho node thật; node bị thay có key mới, không tự ghép theo selector. Sang document mới tạo documentSessionId mới. Nó khác rendererSessionId: một bên là document để chống trộn node, một bên là phiên browser dùng kiểm môi trường.

Evidence source self chỉ evidence trong record chủ, sourceId null; không đưa contentHash của chính record vào field tự tham chiếu. Evidence ngoài observation phải resolve qua observationRefs ID/hash. dataPointer chỉ là JSON Pointer vào track/sample trong cùng record, không URL/code; khi có pointer không nhân đôi giá trị sample lớn. Validator phải resolve được pointer/ref trước khi gọi claim measured/observed.

Mỗi claim có tier riêng. Tag canvas/URL hint measured không làm claim engine measured; kết luận rộng hơn evidence phải inferred/unknown với limitation. Không lưu confidence percentage chưa hiệu chỉnh. Value/unit phải giữ loại nguồn: CSS pixel khác media pixel, intrinsic dimensions khác decoded frame, CSS duration khác estimated observation interval.

### 3.12. ObservationSession và MotionAssessment

```text
ObservationSession = {schemaVersion: 1, id, contentHash, createdAt,
  analysisRef: RecordRef, documentSessionId, environment,
  status: completed | cancelled | interrupted | failed,
  startedAt, endedAt, elapsedMs, limits, coverage,
  targets, tracks, events, evidence: [Evidence, ...], gaps, checkpoints}
ObservationCheckpoint = {id,label,requestedAtMs,sampleAtMs,screenshotAtMs,
  resourceId: string | null, geometry, coverage, conditions,
  mediaTime: number | null, animationPhase, limitations}
MotionAssessment = {schemaVersion: 1,id,contentHash,createdAt,
  supersedesId: UUID | null, referenceSessionRef: RecordRef,
  candidateSessionRef: RecordRef,
  checkpointPairs: [{referenceCheckpointId,candidateCheckpointId,
    status: reviewable | reference-only,reasonCodes,notes}],
  scope,observations,issues,
  decision: draft | needs-evidence | accepted-scoped,
  acceptance: null | {actor:'local-user',acceptedAt,sourceAssessmentRef,
    localRunConfirmed:true,limitationsAcknowledged:true}}
```

Preparing/recording/paused là trạng thái job đang chạy, không là ObservationSession đã công bố bất biến. Mỗi track ghi `{nodeKey,samples:[{tMs,properties}]}`. Event có `{type,tMs,nodeKey}` cùng scroll offset hoặc metadata video khi đúng loại. Không ghi raw phím/input/click text/pointer path. Gaps có startMs/endMs/reason; JSON timestamp đơn điệu tương đối không được bịa mẫu khi thiếu. targets tối đa 50; dữ liệu tổng gồm keyframes/events/evidence tối đa 8 MiB JSON/phiên, PNG tối đa 3 ảnh/8 MiB riêng.

Event `type:'video'` dành cho các target video được admission xác minh, gồm `signal`, `sourceRevision`, `intrinsicWidth`, `intrinsicHeight` và `mediaTime` (null khi chưa có metadata). `signal` nhận source-change, snapshot, loadstart, emptied, loadedmetadata, resize, playing, pause, waiting, ended hoặc error. `sourceRevision` là số thứ tự cục bộ của thay đổi currentSrc được quan sát, không phải ID byte hay URL. Mẫu `videoFrame` giữ kích thước media pixels độc lập và có thể có `sourceRevision`. Phiên v1 cũ giữ nguyên dữ liệu khi đọc.

Codec value chung cho audit: số hữu hạn giữ nguyên; null là unknown; Infinity/-Infinity/NaN thành tagged `{kind:'non-finite',value:'positive-infinity'|'negative-infinity'|'nan'}`; CSSNumericValue thành `{kind:'css-numeric',value,unit}` khi đọc được đơn vị, nếu không `{kind:'unavailable',reason}`. Không gọi JSON.stringify trực tiếp lên object API để mất field hoặc biến Infinity thành null không giải thích. Chuỗi auto giữ literal với source API; computed progress overshoot không clamp thành 0…1. URL nhạy cảm lồng trong CSS/keyframe/sample đi qua scrub sâu; dùng `{kind:'redacted',reason}` thay giá trị đã che và giữ limitation, không log raw secret hoặc giữ hash của record trước khi lọc.

conditions checkpoint ghi environment/viewport/scale/crop và trigger/state/iteration/direction/phase có nguồn. Ghi requested/sample/screenshot times riêng vì screenshot không atomic với sample. PNG crop là Resource riêng; không tạo Capture stable hoặc thay readiness để được static comparable. Partial/geometry thay/phase thiếu là limitation của checkpoint. accepted-scoped chỉ phạm vi thật người dùng đã review theo chương 18, không cam kết toàn timeline/4K/scene gốc.

START_OBSERVATION với analysis ephemeral phải nêu việc lưu analysis nền và tạo analysisRef trước khi bắt đầu. Checkpoint/job chunks riêng có sequence/token/document và transaction nhỏ, không giữ DB transaction qua network. Interrupted giữ phần đã checkpoint có nhãn nếu user chọn lưu; cleanup không ghi record đủ thời lượng giả. Không tạo vòng hash: analysis ban đầu → session → analysis dẫn xuất tham chiếu session; session luôn trỏ analysis ban đầu.

### 3.13. DB v3, policy và retention nhánh A

Nâng DB lên version 3 sau nền v2, tạo store `analyses`, `observations`, `motionAssessments` keyPath id. Index v3 đều non-unique: analyses có createdAt→createdAt và derivedFromId→derivedFromId; observations có createdAt→createdAt và analysisId→analysisRef.id; motionAssessments có createdAt→createdAt, referenceSessionId→referenceSessionRef.id, candidateSessionId→candidateSessionRef.id và supersedesId→supersedesId. Nền v2 giữ index createdAt của captures và comparisonId của reviews theo bảng store. Không tạo nested keyPath qua array như observationRefs.id để giả index từng reference; graph array refs được đọc/kiểm trong transaction repository. Nâng trực tiếp v1→v3 chạy đủ bước tạo store v2 rồi v3; không migrate Capture v1 thành audit mới hoặc sửa nhóm M4. Schema record mới là 1 độc lập DB version 3 và Capture schema 2.

| Nơi lưu | Nội dung và giới hạn |
|---|---|
| chrome.storage.local | SitePolicy `{origin,enabled,registrationId,updatedAt}`; danh sách do user bật, không history URL/query/text |
| chrome.storage.session | Auto analysis ephemeral, tối đa 1/tab và 10 tab, 1 MiB/analysis, 4 MiB JSON tổng analysis; kiểm quota browser thật và giữ chỗ control data; không sống qua browser restart |
| analyses | Chỉ snapshot user lưu/chọn bắt đầu observe; 1 MiB JSON mỗi analysis; bất biến |
| observations | Phiên user chọn lưu, 8 MiB JSON mỗi record; source analysisRef/resources được bảo vệ |
| motionAssessments | Nhận xét và acceptance có scope bất biến; tối đa 1 MiB/record |
| resources | PNG checkpoint, nằm trong budget resource local 256 MiB hiện có |

Giữ tối đa 10 analysis và 5 observation **không có tham chiếu** theo ngày tạo; UI giải thích trước Save rằng bản không dùng có thể bị dọn theo giới hạn. Đồ thị giữ nguồn gồm `PageAnalysis.captureRefs → Capture`, `ObservationSession.analysisRef → PageAnalysis`, analysis dẫn xuất `observationRefs → ObservationSession`, `MotionAssessment.referenceSessionRef/candidateSessionRef → ObservationSession`, `acceptance.sourceAssessmentRef → MotionAssessment` và `checkpoints[].resourceId → Resource`. Mọi record đã lưu, job chưa kết thúc và draft giữ các nguồn bắt buộc của nó cùng nguồn bắc cầu; analysis được giữ bởi session vì thế tiếp tục giữ capture liên quan. Lineage cũng pin nguồn: PageAnalysis.derivedFromId→analyses, MotionAssessment.supersedesId→motionAssessments và Capture v2.derivedFromId→captures. Nguồn phải tồn tại khi commit, không tự tham chiếu hoặc tạo cycle; không cascade xóa parent. Legacy adapter không rewrite ID/hash/schema hoặc gán UUID giả cho v1. Trước khi A1 Save nhận CaptureRef, DATA-004 phải guard cả putCapture/pruneCaptures legacy: embed không overwrite capture đã được tham chiếu, prune không xóa baseline audit. Kiểm đồ thị chung khi retention, DELETE_CAPTURE, DELETE_AUDIT_RECORD và GC resource; commit record mới cùng refs trong một transaction để không tạo dangling reference. Xóa trả AUDIT_IN_USE nếu có refs; không cascade source records để tự vượt. Tổng JSON metadata riêng nhánh A tối đa 64 MiB, ngoài binary resource budget; đạt quota thì chỉ dọn unreferenced hoặc yêu cầu user xuất/xóa, không làm mất baseline. Receipt/job/token/private raw API object không export.

Resource integrity được kiểm lại khi xem/export/accept như static. Export audit public projection giữ đúng hash; cần redaction thì tạo derived record/hash mới hoặc không chia sẻ, không sửa payload rồi giữ hash cũ. Scope node/URL được lọc trước commit; data/blob URLs chỉ giữ sourceType, không payload/token trong public evidence.

## 4. Trường hợp lỗi, giới hạn và phục hồi

| Tình huống | Hành vi và phục hồi |
|---|---|
| Version lạ, JSON không hợp lệ hoặc số không hữu hạn | `UNSUPPORTED_SCHEMA`/`INVALID_CAPTURE`; giữ nguyên record cũ, cho xem lỗi chẩn đoán |
| Hash capture/resource sai | Chặn dùng cho replay/export chuẩn/accept; không tự tải nguồn mới vào cùng ID |
| Tham chiếu thiếu | `RESOURCE_MISSING` hoặc `CAPTURE_IN_USE`; truy vết ID, chụp/nhúng lại thành snapshot mới nếu cần |
| Quota/transaction lỗi | Rollback, giữ baseline; cho chủ động xuất/xóa dữ liệu |
| Hai Studio sửa draft cùng lúc | Draft có revision counter cục bộ; optimistic check trước ghi; xung đột không đè dữ liệu đã lưu |
| Một tab xóa khi tab khác đang xuất | Export giữ lease tham chiếu capture đến khi xong/hủy; xóa bị từ chối trong lúc dùng |
| Nâng DB bị chặn | Đóng connection cũ và reload; không reset database |
| Worker restart giữa ghi | Transaction hoặc hoàn tất hoặc rollback; job phục hồi theo chương 03 |
| Phiên browser mới | Session ID mới; pair với capture phiên cũ chỉ xem tham khảo; không viết metadata mới vào ảnh cũ |
| Xóa nhóm có lịch sử | Xóa các revision đã chọn sau khi xử lý tham chiếu; comparison đang giữ revision ngăn xóa revision đó |

Giới hạn: 1.000 node; snapshot message 32 MiB JSON; 6 MiB/asset; 32 MiB tổng asset nhị phân duy nhất/capture không tính screenshot/tài liệu; 40 MiB JSON legacy; MHTML riêng tối đa 40 MiB; local resource budget 256 MiB. Chương 10 áp dụng giới hạn ảnh diff riêng. Đây là chính sách app, không phải tất cả là quota của Chrome.

Bổ sung nhánh A: audit JSON/API không đồng bộ hoặc không hỗ trợ phải có tagged/unknown; doc token stale dừng session; resource sai chặn export/accept; session đang recording không được hiển thị như đã lưu đủ. SitePolicy tắt/permission revoke phải dừng listener và xóa ephemeral theo phạm vi, không tự xóa các bản user đã lưu.

## 5. Test case, bằng chứng và tiêu chí hoàn thành

Tất cả test hợp đồng mới dưới đây **chưa chạy**. Các test legacy đã đạt vẫn giữ nguyên giới hạn bằng chứng của chúng.

| ID | Yêu cầu | Thiết lập | Kết quả cần chứng minh |
|---|---|---|---|
| 04-TC-01 | 04-REQ-01/04 | Fixture hash biết trước, key JSON khác thứ tự, PNG byte khác | Hash ổn định theo canonical; byte khác tạo resource khác |
| 04-TC-02 | 04-REQ-02 | Nhúng lại một capture đang review | ID/hash mới, ảnh/capture/cặp/report cũ không đổi |
| 04-TC-03 | 04-REQ-03 | Upgrade DB v1 có đủ, thiếu và hỏng data URL | Record gốc không bị rewrite; unknown giữ đúng, record khác vẫn đọc |
| 04-TC-04 | 04-REQ-05 | Tạo hơn 5 capture, baseline có UI/comparison/group tham chiếu | Chỉ dọn unreferenced, GC không xóa resource đang dùng |
| 04-TC-05 | 04-REQ-04/05 | Hủy/worker stop/quota đầy giữa transaction | Không record hoàn tất nửa chừng, nguồn không mất |
| 04-TC-06 | 04-REQ-06 | Accept report rồi sửa checklist/bản dựng/nhóm | Report và group revision mới; accepted cũ chỉ còn đúng phạm vi lịch sử |
| 04-TC-07 | 04-REQ-05 | Xóa qua hai tab trong lúc export | Lease/ref check ngăn mất snapshot; xung đột được báo |
| 04-TC-08 | 04-REQ-03 | Worker restart và browser restart | ID phiên giữ qua worker, đổi qua browser; cặp cũ không được nâng môi trường |
| 04-TC-09 | 04-REQ-01 | Capture public export/import JSON kiểm digest, resource thiếu | Projection hash nhất quán, missing bị phát hiện; import ZIP chưa phải tính năng core |

Test bổ sung nhánh A, tất cả **chưa chạy**:

| ID | Yêu cầu | Thiết lập | Kết quả cần chứng minh |
|---|---|---|---|
| 04-TC-10 | 04-REQ-01/03 | DB v1/v2→v3, analysis→session→derived analysis | Migration giữ nguồn, record/ref/hash không vòng |
| 04-TC-11 | 04-REQ-01 | Infinity/CSS numeric/overshoot/unit và URL lồng keyframe | Tagged codec, deep scrub và nguồn số đo đúng |
| 04-TC-12 | 04-REQ-04/05 | Chunk trùng/mất/interrupted; quota ephemeral; analysis→capture, session→PNG và GC/commit đồng thời | Không timeline/mẫu giả; từ chối xóa nguồn đang dùng, không dangling ref hoặc mất sessionId do quota |
| 04-TC-13 | 04-REQ-02/06 | Save/accept rồi sửa MotionAssessment | Successor bất biến, bảo vệ nguồn và không đổi static contracts |
| 04-TC-14 | 04-REQ-01 | A1 closed shape, numeric keys 10/2, getter/prototype/cycle, local ref thiếu | Canonical/hash độc lập, không thực thi accessor; lỗi code/path không raw value |
| 04-TC-15 | 04-REQ-03/05 | DB indexes v3, lineage pin, legacy put/prune với CaptureRef audit | Upgrade không rewrite; parent/capture/PNG còn refs được giữ |

Hoàn thành khi contracts có validator và fixture, migration chạy được trên DB bản sao, mọi thao tác xóa/GC bảo toàn tham chiếu, các field thiếu không được tự điền để đạt eligibility và report accepted có thể truy đúng snapshot nội dung.

## 6. Công việc triển khai cùng phụ thuộc

| ID | Công việc | Phụ thuộc | Kết quả | Trạng thái |
|---|---|---|---|---|
| 04-WORK-01 | Validator/public projection/canonical hash và fixture | 01, 03 | Một nguồn chuẩn schema | Chưa bắt đầu |
| 04-WORK-02 | Nền DB v2, resource repository và adapter v1; bước trung gian khi lên v3 | 04-WORK-01 | Upgrade không mất dữ liệu; không coi resource repository đã có | DBschema/legacyview PASS; resource repository chưa có |
| 04-WORK-03 | Transaction, receipts, lease và retention | 03, 04-WORK-02 | Chống trùng, giữ baseline và recovery | Chưa bắt đầu |
| 04-WORK-04 | Comparison/review và optimistic draft | 10–11 | Evidence và approval bất biến | Chưa bắt đầu |
| 04-WORK-05 | Group revision và ref checks | 13, sau M3 | Nhóm M4 giữ lịch sử | Chưa bắt đầu |
| 04-WORK-06 | Audit schema/public projection/tagged codec/hash/ref validators | 04-WORK-01, 14–18 contracts | PageAnalysis/session/assessment có fixture, URL scrub và hash đúng | A1PageAnalysiscore PASS; session/assessment chưa có |
| 04-WORK-07 | Migration v1→v2→v3, audit stores/index và đọc dữ liệu cũ | 04-WORK-02/06 | Profile/IndexedDB thật nâng cấp không viết lại hoặc mất capture | PASS A1-DATA-002,39/39 |
| 04-WORK-08 | Audit repository/ref graph, immutable save, retention/quota và GC transaction | 04-WORK-03/06/07, 03-WORK-05 | Save/delete bảo vệ capture/session/PNG, kiểm race và quota | Profile A1 DB v3 PASS. A2/M và production Save còn mở. |

### Lịch sử thay đổi

| Ngày | Phiên bản | Thay đổi | Ảnh hưởng |
|---|---|---|---|
| 2026-11-26 | 0.1 | Chốt hợp đồng đích, DB/resource, migration và bất biến | Chương 02–13 dẫn chiếu tên trường/quy tắc tại đây |
| 2026-11-26 | 0.2 | Bổ sung PageAnalysis, ObservationSession, MotionAssessment, DB v3 và giới hạn lưu trữ | Hợp đồng chung chương 14–18; giữ Capture v2 và Comparison hiện có |
| 2026-11-26 | 0.3 | Làm rõ nền DB v2/audit v3 chưa triển khai; bổ sung WORK schema/migration/repository cho workflow | Task A1-DATA-* phải review và PASS riêng; không đổi schema đích |
| 2026-11-26 | 0.4 | Review A1: appendix PageAnalysis exact, canonical an toàn, index/lineage/legacy ref guards | DATA-001 chỉ pure A1; migration/repository/semantic/browser có task riêng |
| 2026-11-26 | 0.5 | W1 runtime review: legacy CaptureId và diagnostic/data-key privacy | DATA-001 mở lại fix/regression, không hạ hỗ trợ legacy refs |


Ghi chú triển khai 2026-11-27: DATA003 thêm immutable PageAnalysis save/get/list và transaction reference fence. DATA004 thêm guards và quota/GC theo DB v3. Snapshot identity do worker cấp, repository giữ dữ liệu đo gốc. Writer attachment nội bộ đã có, đường MHTML legacy và lease export vẫn thuộc rollout tiếp theo.
