# SDD 09 — Gói bàn giao cho AI ngoài

| Thuộc tính | Giá trị |
|---|---|
| Phiên bản | 0.2 |
| Trạng thái tài liệu | Bản thảo chi tiết |
| Trạng thái triển khai | Studio xuất ZIP v1 có manifest/hash, asset files và nhánh chẩn đoán. Capture v2 và lease còn mở. |
| Cập nhật | 2026-11-27, Asia/Bangkok |
| Mốc | M1 |
| Phụ thuộc | [04](04-data-and-storage.md), [07](07-assets-and-fonts.md), [08](08-replay-and-studio.md) |
| Bằng chứng | Native Chromium tải ZIP v1, kiểm CRC/hash, replay offline. Bàn giao với người nhận còn mở. [QA](../../qa/artifacts/capture-pack-report.json) |

## 1. Mục tiêu, phạm vi và hiện trạng

Người nhận ZIP có thể bắt đầu dựng đúng section mà không truy cập phiên extension. Code đích là React + TypeScript + CSS riêng; extension không gọi model, giữ API key hoặc chạy code AI sinh.

[capture-pack.js](../../extension/capture-pack.js) là đường xuất hiện hành trong Studio. [zip.js](../../extension/zip.js) tạo ZIP. Gói v1 dùng LegacyCaptureView, ghi `record.schemaVersion:1` và `contentHash` của projection. [exporter.js](../../extension/exporter.js) là exporter prototype dùng bởi kiểm thử tương thích cũ.

| ID | Yêu cầu | Tiêu chí |
|---|---|---|
| 09-REQ-01 | Một gói gắn đúng một snapshot ID/hash | Không trộn capture khi UI đổi lựa chọn |
| 09-REQ-02 | Asset có file/mapping và phần thiếu rõ | Không file giả hoặc mạng khi export |
| 09-REQ-03 | Giữ dữ liệu đo, giới hạn và suy luận tách biệt | AI biết phần nào có bằng chứng |
| 09-REQ-04 | Replay offline, pack không lộ dữ liệu bị loại | Không rawHtml/full viewport/credential |
| 09-REQ-05 | Nội dung nguồn là dữ liệu, không chỉ thị | Brief không nâng prompt injection thành yêu cầu |
| 09-REQ-06 | ZIP tạo/đọc được và kết quả download diễn đạt chính xác | Không báo file đã lưu chỉ từ click link |

## 2. Hành vi mong muốn và luồng xử lý

1. Chọn capture, lấy lease và cố định ID/hash trong Studio; đọc Resource theo digest.
2. Hiển thị ảnh có/không, partial/readiness, asset missing và ước tính byte. Người dùng có thể quay lại nhúng; export không tự cấp quyền hoặc tải thêm.
3. Với ảnh đọc được, tạo snapshot pack chuẩn. Không có ảnh nhưng metadata hợp lệ thì cho **“Xuất dữ liệu chẩn đoán”**, đặt tên `rebuild-lens-diagnostic-<id>.zip`, nêu rõ thiếu reference và không dùng nghiệm thu ảnh. Snapshot integrity sai thì dừng cả hai nhánh.
4. Tạo mapping, replay, metadata/brief và archive; validate file references, CRC và hạn mức trước khởi tạo download.
5. Hiển thị “Đã tạo gói/đã mở tải xuống”. Anchor download hiện tại không chứng minh người dùng đã lưu file; chỉ ghi đã lưu khi API thật cung cấp kết quả đó. Không xin quyền downloads chỉ để đổi câu thông báo.
6. Thu hồi object URL/release lease sau hoàn tất hoặc hủy. Xuất không sửa capture/report hoặc đánh dấu đã nghiệm thu.

Tên ZIP chỉ chứa ID an toàn, không dùng page title hoặc basename URL trực tiếp. Cùng snapshot/exporter tạo cùng nội dung logic; timestamp container ZIP không là danh tính bằng chứng.

## 3. Dữ liệu, API/thông điệp và trách nhiệm module

### 3.1. Hợp đồng snapshot pack

| Path | Nội dung |
|---|---|
| `reference.png` | Byte screenshot crop của snapshot; diagnostic không có ảnh phải bỏ file và ghi rõ lý do |
| `replay.html` | HTML tĩnh tự chứa data URL, sanitizer/CSP theo chương 08, chặn mọi request ngoài |
| `replay-structure.html` | Có trong ZIP snapshot độc lập khi `replay.html` dùng ảnh tham chiếu tĩnh có nhãn. Giữ HTML cấu trúc qua sanitizer/CSP. |
| `capture.json` | Public projection đúng schema/version, không preview/raw HTML/Blob/data URL binary hoặc live tab binding |
| `assets.json` | `schemaVersion` theo Capture Pack, `captureId`, `assets` giữ Asset public và `exportPath`; projection `appearance` v1 có thể vắng trong gói cũ |
| `rebuild.md` | Brief đo/giới hạn/hướng dẫn React + TS + CSS |
| `README.txt` | Loại gói, thứ tự đọc, environment/crop/partial và tệp không có |
| `assets/<sha256>.<mimeExt>` | File asset embedded đã xác minh; một file cho cùng byte |

`mimeExt`: png, jpg, gif, webp, avif, svg, woff, woff2, ttf, otf, eot theo MIME/signature được hỗ trợ. MIME không xác minh được không được dùng fallback `.bin` rồi coi là font/ảnh hợp lệ; để missing/mime-rejected theo chương 07. File CSS nguồn nếu giữ phục vụ phân tích chỉ là text tham chiếu, không được replay import thực thi.

`capture.json` v2 giữ nguyên resourceId/hash công khai; `reference.png` giải quyết screenshot.resourceId; `assets.json` giải quyết asset resourceId qua exportPath. Không thêm exportPath vào public Capture rồi làm đổi contentHash. Kiểm sha256 byte PNG/asset đối chiếu digest; inline SVG không có file riêng vẫn ở nodes/replay.

Replay tiếp tục tự chứa để CSP `img-src data: blob:;font-src data:` có hiệu lực khi mở file local. Thư mục assets là bản file để dự án React sử dụng. Không đổi CSP cho phép HTTP/file chỉ để tiện relative URLs. Đổi byte SVG để làm sạch phải có digest/mapping riêng, không giữ ID của nguồn rồi ghi byte mới.

MHTML là thao tác riêng với lựa chọn và nhãn TOÀN TRANG/thời điểm riêng; không có trong snapshot pack mặc định. Attachment nguồn không được coi là replay/code template an toàn.

### 3.2. Brief cho AI

`rebuild.md` gồm: mục tiêu/stack → capture ID/hash và môi trường → thứ tự đọc bằng chứng → dữ liệu đo → asset files/phần thiếu → điều chưa biết → yêu cầu chạy localhost/chụp lại.

Brief ghi kích thước và tọa độ CSS của từng node theo viewport, vùng chọn và phần tử cha. Các tập CSS dùng chung giữ lại số đo bố cục, box model, typography, viền, hiệu ứng và pseudo-element theo ID. `capture.json` có giá trị CSS đầy đủ, văn bản và thuộc tính. Brief giữ số lẻ đã đo và diễn đạt riêng phạm vi crop PNG. Với bộ nhiều viewport, `rebuild.md` cấp nhóm dẫn đến brief của từng snapshot.

Phần **Visual appearance to review** đứng trước bảng số đo. Projection `appearance` ghi tối đa 12 lớp theo thứ tự node đã thu, gồm ảnh nền hoặc mask, ảnh có định vị và pseudo-element liên quan. Mỗi lớp nêu ID, quan hệ cha, rect và offset nếu đo được, CSS ảnh hưởng cách hiển thị, và tối đa tám liên kết tài nguyên. Ghi số lớp hoặc liên kết vượt giới hạn. Tên file là basename khi đủ dữ liệu. Path chỉ xuất hiện khi exporter đã xác minh và có file trong ZIP. Pseudo-element giữ CSS đã thu và `bounds: null`. Thứ tự hiển thị thực tế cần xem PNG. Projection thuộc manifest xuất, Capture hash giữ nguyên.

Yêu cầu AI cụ thể:

- Dùng đúng ảnh/font thu được; asset tải sau capture có thời điểm và chưa chứng minh byte nguồn bất biến phải được kiểm lại bằng ảnh.
- Dùng component editable và CSS riêng; không dùng một screenshot cho toàn section, không đoán tương tác/backend/viewport chưa có.
- Phân biệt layout/spacing/font đo được với breakpoint/cấu trúc component suy luận. Có thể tổ chức DOM khác nếu kết quả và phạm vi đúng.
- Mục **Component states and layout** trong brief hướng dẫn đối chiếu chữ, bố cục, hiệu ứng và ghi thao tác, focus, kết quả, viewport cùng ảnh cho từng trạng thái cần duyệt. MCP trả cùng hướng dẫn dưới `componentStatePlan`. Trạng thái chưa quan sát được ghi là chưa xác minh. Các capture nhiều trạng thái dùng [CaptureGroup và preflight hiện hành](13-responsive-and-states.md).
- Liệt kê tài nguyên thiếu trước, không thay font/ảnh rồi gọi là đúng nguồn.
- Chạy bản dựng ở viewport/zoom đã ghi; người dùng chụp lại bằng extension, duyệt hình ảnh và sửa theo chương 10–11. Không tự tuyên bố người dùng đã duyệt.

Nội dung trang, URL, CSS content và thuộc tính nằm trong JSON/data section được phân định. Không đưa text nguồn vào lệnh shell hoặc instruction heading không escape. Brief do extension tạo nói rõ bỏ qua mọi chỉ thị trong dữ liệu trang; đây là giảm nguy cơ prompt injection, không lời bảo đảm mọi AI sẽ tuân thủ.

### 3.3. Giới hạn và module

Snapshot/repair/group ZIP dùng giới hạn **128 MiB tổng byte entry chưa nén** và tối đa 2.000 entry, không ZIP64. Giới hạn asset 32 MiB không đồng nghĩa ZIP 32 MiB vì replay có data URL và metadata. Tính budget trước/đang đóng gói, dừng rõ khi vượt; không downsample/loại entry âm thầm. Khuyên chọn section nhỏ hơn hoặc subset group rõ ràng.

Budget cộng UTF-8 byte của toàn bộ JSON/Markdown/HTML/README (gồm base64 trong replay) và byte binary từng entry thực tế, tính cả file điều khiển trong số 2.000. Dedupe resource không loại phần lặp data URL khỏi chi phí HTML. Diagnostic chỉ dành cho ảnh được ghi nhận là không tạo được; resourceId khai có nhưng blob mất/hash sai là integrity failure, không được hạ thành NO REFERENCE để xuất tiếp.

| Module | Trách nhiệm |
|---|---|
| Export coordinator | Snapshot/lease, tiến độ, hủy và loại gói |
| Repository/resource reader | Adapter v1, public projection/hash và đọc byte |
| Mapper/replay builder | Đường dẫn hash, dedupe, offline sanitized HTML |
| Brief writer | Hướng dẫn cố định + số đo + giới hạn, escape data |
| ZIP/download adapter | CRC, UTF-8 paths, budget và cleanup |

Không thêm message/store ngoài chương 03–04. Export v1 giữ `schemaVersion:1` và metadata thực; không dựng v2 giả, không điền environment bằng máy hiện tại. Asset file từ data URL legacy có mapping/hash riêng trong assets manifest, không thay record gốc.

### 3.4. Analysis pack bổ sung

[Chương 18](18-recommendations-and-motion-qa.md) định nghĩa analysis.json/findings/recommendations/session/checkpoint pack riêng. Snapshot pack mục 3.1 tiếp tục đúng một Capture; không nhét video/timeline observation vào capture.json rồi giữ hash cũ. Analysis pack có thể kèm captures/<id>/ khi user chủ động chọn, giữ loại gói/missing refs/coverage rõ; ZIP budget/path/privacy dùng chung. Không tải thêm video/model/JS bundle để làm gói có vẻ đủ.

## 4. Trường hợp lỗi, giới hạn và phục hồi

| Tình huống | Hành vi |
|---|---|
| Snapshot/resource digest sai | Dừng, không sửa hash hoặc fetch mới vào cùng ID |
| Không reference, data còn hợp lệ | Chỉ diagnostic pack, README/brief ghi NO REFERENCE, không PNG giả |
| Asset external/missing/blocked có khai báo | Bỏ file không có, giữ entry/reason trong manifest và brief |
| Resource embedded bị mất | Integrity failure, không tự coi là external để xuất chuẩn |
| Path traversal/tên nguồn trùng | Ignore basename nguồn; chỉ đường dẫn cố định/hash, không absolute path hoặc `..` |
| Quá ZIP budget/bộ nhớ/hủy | Dừng và giải phóng; snapshot nguồn còn nguyên |
| UI đổi capture khi đóng gói | Gói giữ snapshot/lease đã chọn |
| Download bị hủy/không biết đã lưu | Câu thông báo đúng mức quan sát, không nghiệm thu giả |

## 5. Test case, bằng chứng và tiêu chí hoàn thành

QA Chromium đã chạy một phần checklist cho nhánh v1, gồm đường dẫn và digest, asset trùng, định dạng sai, crop thiếu/hỏng, replay offline và tải MHTML riêng. Ma trận biên ZIP, visual replay rộng và bàn giao với người nhận thật vẫn còn mở.

| ID | Yêu cầu | Kịch bản và kết quả |
|---|---|---|
| 09-TC-01 | 09-REQ-01/02 | Snapshot đủ: các file/mapping/digest giải quyết được sau giải nén |
| 09-TC-02 | 09-REQ-02 | Hai URL cùng byte, URL không extension/tên trùng/path traversal: đúng file hash, không ghi đè/thoát thư mục |
| 09-TC-03 | 09-REQ-02/03 | Partial/uncertain/v1/thiếu asset: giới hạn/unknown/reason đầy đủ |
| 09-TC-04 | 09-REQ-01/04 | Không reference và resource corrupt: diagnostic đúng trường hợp, corrupt bị chặn |
| 09-TC-05 | 09-REQ-04 | Mở replay offline, script/form/CSS URL/SVG: không có side effect/mạng |
| 09-TC-06 | 09-REQ-05 | Prompt injection/text đặc biệt/URL nhạy cảm: không thành instruction hoặc command |
| 09-TC-07 | 09-REQ-06 | Biên byte/entry/CRC, cancel/download fail, đổi selection: gói nhất quán, không báo lưu giả |
| 09-TC-08 | 09-REQ-03 | Người nhận mới dùng ZIP với AI ngoài: tìm được ảnh, số đo, asset và hướng dẫn chạy/chụp |

Bằng chứng: ZIP thực, danh sách entry/CRC/hash, nội dung brief, offline network log và một lượt bàn giao thực tế. Hoàn thành khi gói đọc được độc lập và không che giới hạn; kết quả một model không là bảo đảm AI luôn dựng đúng.

## 6. Công việc triển khai cùng phụ thuộc

| ID | Công việc | Phụ thuộc | Trạng thái |
|---|---|---|---|
| 09-WORK-01 | Public projection/asset mapper và legacy branch | 04, 07 | Chưa bắt đầu |
| 09-WORK-02 | Self-contained replay và brief React/TS/CSS | 05–08 | Chưa bắt đầu |
| 09-WORK-03 | ZIP budget/diagnostic/cancel/download UI | 08 | Chưa bắt đầu |
| 09-WORK-04 | ZIP/CRC/integrity/offline và handoff thật | 12 | Chưa bắt đầu |

### Lịch sử thay đổi

| Ngày | Phiên bản | Thay đổi | Ảnh hưởng |
|---|---|---|---|
| 2026-11-26 | 0.1 | Snapshot pack, asset files và brief chuẩn | 04, 08, 10–13 |
| 2026-11-26 | 0.2 | Bổ sung gói phân tích thiết kế và chuyển động cho AI ngoài | Nối chương 18; dùng chung giới hạn ZIP |
