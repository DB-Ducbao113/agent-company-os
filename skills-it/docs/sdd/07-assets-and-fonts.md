# SDD 07 — Ảnh, SVG, font và tài nguyên

| Thuộc tính | Giá trị |
|---|---|
| Phiên bản | 0.2 |
| Trạng thái tài liệu | Bản thảo chi tiết |
| Trạng thái triển khai | Pipeline asset prototype đã có; resource/hash/bất biến và export file chưa triển khai đầy đủ |
| Cập nhật | 2026-11-26, Asia/Bangkok |
| Mốc | M1 |
| Phụ thuộc | [03](03-architecture-and-permissions.md), [04](04-data-and-storage.md), [05](05-dom-css-and-layout.md), [06](06-screenshot-and-consistency.md) |
| Bằng chứng | Đọc background/capture; 11 test nền không thay kiểm tra CDN/quyền Chrome thật |

## 1. Mục tiêu, phạm vi và hiện trạng

Lấy đúng nguồn ảnh/font đã tham chiếu, chỉ rõ phần không có và cung cấp file tái sử dụng. Lấy được byte là kết quả kỹ thuật, không tự chứng minh giấy phép sử dụng tài nguyên.

[capture.js](../../extension/capture.js) phát hiện ảnh/CSS URL/font-face. [background.js](../../extension/background.js) đã có permission check, credential-free fetch, MIME/size gates, rewrite và nhúng data URL. Target thêm mapping/resource digest, trạng thái có mã và capture dẫn xuất bất biến; không gọi các yêu cầu mới là đã nghiệm thu.

| ID | Yêu cầu | Liên quan |
|---|---|---|
| 07-REQ-01 | Đúng URL đang dùng và đúng base của tham chiếu | CAP-04, VIS-03 |
| 07-REQ-02 | Quyền theo origin và fetch không credential | CAP-06 |
| 07-REQ-03 | Timeout/byte/MIME được kiểm trong stream | PROD-02 |
| 07-REQ-04 | Resource hash và capture dẫn xuất bất biến | CMP-06 |
| 07-REQ-05 | Font khai báo/đã tải/file nhúng được phân biệt | CAP-04, VIS-02 |
| 07-REQ-06 | Thiếu tài nguyên không bị che bởi fallback giả | PROD-02, REB-03 |

## 2. Hành vi mong muốn và luồng xử lý

### 2.1. Phát hiện

- Ảnh HTML dùng `currentSrc` nếu có, ghi natural/display size và object-fit/position qua node. Không tự tải mọi biến thể srcset.
- URL trong CSS background, mask và pseudo resolve theo document base hoặc stylesheet chứa rule, giữ query có nghĩa về kích thước/nội dung sau khi lọc nhạy cảm.
- Inline SVG giữ trong clone an toàn; SVG image/use ngoài vùng chỉ nhúng khi có thể thu an toàn. Không chạy SVG như document.
- Font-face đọc được có family/style/weight/src/unicode-range; API document.fonts là bằng chứng tải, không chứng minh từng glyph. CSSOM bị chặn tạo warning/stylesheet URL để người dùng cân nhắc cấp quyền.
- `data:`/`blob:` đọc ở context nguồn nếu còn khả dụng, có giới hạn byte. Không gửi blob URL sang worker rồi mặc định fetch được như URL HTTP; tab/document đã đổi thì báo blob-unavailable.

Giữ quan hệ node/CSS/font-face → Asset → Resource. Không tự thu asset không liên quan section; khi chưa chứng minh được font-face có dùng thật, ghi là ứng viên, không tuyên bố chắc chắn đang dùng.

### 2.2. Quyền và nhúng

Capture v1 bổ sung nhúng tại lúc chụp theo [M1-REPLAY-FIDELITY](../workflow/tasks/M1-REPLAY-FIDELITY.md). Collector đọc các URL ảnh/font cùng origin đã phát hiện và blob còn sống ngay trong source context với credentials omit, no referrer, redirect error, tối đa 4 giây cho cả lượt và 6 MiB mỗi asset. Ngân sách lượt nhúng sớm là 8 MiB để giữ chỗ cho base64 trong record JSON legacy. Kết quả có bytes/fetchedAt, lỗi giữ reason. Asset cross-origin tiếp tục qua user gesture tại Studio theo luồng bên dưới.

Với trang file HTML local, worker chỉ nhúng ảnh có URL trùng với ảnh đã tải trong `document.images` của đúng browser documentId nguồn. Cần quyền truy cập file đã bật cho extension. URL trong payload tự nó không cấp quyền đọc tệp. Worker giữ byte gốc, kiểm MIME/byte budget rồi rewrite replay thành data URL trước khi commit. Font và ảnh nền file local chưa được nhánh này tự đọc.

1. Studio liệt kê asset external và origin còn thiếu quyền.
2. Người dùng bấm xác nhận; xin đúng origin từ user gesture. Permission đã cấp vẫn kiểm lại trước mỗi fetch vì có thể bị thu hồi.
3. Worker đọc theo thứ tự Asset trong capture. Fetch dùng omit credentials, no referrer, redirect error, timeout 12 giây gồm cả đọc body; không thêm authorization/cookie.
4. Kiểm HTTP status, Content-Length để từ chối sớm, rồi đếm byte thực khi stream. Không lưu error HTML thành font/ảnh hoặc một phần file bị cắt.
5. MIME cho phép: PNG/JPEG/GIF/WebP/AVIF/SVG; WOFF/WOFF2/TTF/OTF và EOT nếu decoder/hợp đồng hiện tại nhận diện được; CSS text chỉ phục vụ phân tích font, không execute. Octet-stream chỉ nhận font khi signature nhận diện đúng, không như blob tùy ý có thể chạy.
6. Tính digest/dedupe, kiểm ngân sách và commit capture dẫn xuất. Asset lỗi giữ reason; all-failed vẫn có kết quả từng asset, không sửa nguồn hoặc tự đổi baseline.
7. Stylesheet có font origin mới được liệt kê để người dùng nhúng lần tiếp theo. `@import` sâu bản đầu không tự crawl; ghi rõ font còn chưa xác định.

URL chứa username/password hoặc key query nhạy cảm bị blocked trước fetch/export. Dùng một policy dùng chung, tối thiểu bao phủ token/secret/password/passwd/authorization/credential/session/signature/api-key/access-key/x-amz/x-goog. Heuristic không bảo đảm đã khử mọi dữ liệu riêng tư; UI nhắc xem lại. Các scheme executable bị loại, fragment SVG nội bộ được resolve riêng.

Ngân sách 32 MiB kiểm **sau** đọc có giới hạn 6 MiB và hash/dedupe: ngân sách đầy không làm một bản trùng byte bị từ chối nhầm. Giữ fetchedAt cho mỗi lần đọc; cùng URL không chứng minh server trả đúng byte đã render lúc screenshot. Studio/brief nêu lần fetch muộn và yêu cầu đối chiếu hình ảnh khi nguồn có thể đổi; không ghi “đã xác minh đúng ảnh gốc” chỉ vì URL giống.

### 2.3. Giới hạn đích

| Giới hạn | Cách tính |
|---|---|
| 6 MiB/asset | Body thực, 6×1024×1024 byte; dữ liệu decode từ data/blob cũng áp dụng |
| 32 MiB/capture | Tổng byte nhị phân asset **duy nhất** sau dedupe, không gồm screenshot/tài liệu sinh ra |
| 12 giây/request | Cả network và body; hủy bằng AbortController/timeout |
| 40 MiB legacy JSON | UTF-8 JSON được serialize, không là quota mặc định cho resource v2 |

Đếm stream trước lưu; không tăng hạn mức tự động. Đạt ngân sách thì các asset chưa thu có `pack-limit`. Với MIME nguồn không đủ tin cậy để render thì `mime-rejected`; không dùng extension URL để nạp HTML như ảnh.

### 2.4. SVG và provenance

Byte nguồn có thể lưu như resource tham chiếu, nhưng preview/export replay chỉ dùng ảnh SVG qua img hoặc bản đã làm sạch; bỏ script/handler/external references theo chương 08. Bản làm sạch nếu đổi byte có resource ID mới và mapping provenance, không ghi đè digest nguồn. Không biến nguồn SVG đã tải thành iframe/object trong Studio.

Font hệ thống có thể không có file; ghi phụ thuộc môi trường và thông tin quan sát. Font subset/range giữ đúng rule thu được; không tự ghép font hoặc lấy font “trông gần giống” từ nguồn khác.

## 3. Dữ liệu, API/thông điệp và trách nhiệm module

Asset/Resource/reason đúng [chương 04 mục 3.7](04-data-and-storage.md). `embedded` cần resource hợp lệ; `external` chưa thử nhúng; `blocked` do policy/quyền xác định; `missing` khi fetch/byte/MIME/blob thất bại. Lỗi network chung không được gán chắc chắn thành CORS/redirect khi API không chứng minh.

`EMBED_ASSETS {captureId,assetIds?}` theo chương 03 trả jobId; kết quả là capture ID mới, không bản payload data URL khổng lồ. Collector dùng snapshot protocol giới hạn để chuyển dữ liệu inline được phép; chuyển thành Resource trước commit. Hủy không tạo capture nhúng hoàn tất dở dang; resource tạm không tham chiếu được GC an toàn.

| Module | Trách nhiệm |
|---|---|
| Collector | URL/usage/font candidates, data/blob đọc đúng context |
| Studio | Origin list, grant/deny, tiến độ và lý do thiếu |
| Worker | Gate quyền, fetch, stream limits và job |
| Repository | Hash/dedupe/commit derivative và GC |
| Renderer/exporter | Mapping asset an toàn, offline file và manifest thiếu |

### 3.1. Phân tích media không là tải media

Video/stream/model hints ở [15](15-media-and-video-analysis.md) và [17](17-3d-and-renderer-analysis.md) là Evidence/DesignFinding, không tự tạo Asset embedded hoặc tải segment/file/model. 6 MiB/asset và 32 MiB asset budget không được dùng làm quyền tải media nền. Poster/ảnh được người dùng chọn nhúng vẫn theo policy hiện có; blob/data video chỉ giữ sourceType và hạn chế, không byte hoặc URL runtime token public. File scene chưa có phải vào missingInputs của đề xuất, không fallback rồi gọi là nguồn gốc.

## 4. Trường hợp lỗi, giới hạn và phục hồi

| Tình huống | Status/reason và đường tiếp tục |
|---|---|
| Từ chối/thu hồi quyền | blocked, permission-denied/revoked; thử lại từ click |
| URL nhạy cảm/scheme lạ | blocked, sensitive-url/unsupported-scheme; không đổi policy để tự vượt |
| HTTP 401/403/404/5xx | missing, http-error; không gửi credential để lách |
| Network/redirect chỉ trả TypeError | missing, fetch-failed; không đoán nguyên nhân |
| Timeout/stream quá size/ngân sách | missing với timeout/asset-too-large/pack-limit; không lưu file cắt |
| Font rule/import không đọc được | Warning phần nhận diện chưa biết; không tự thay font |
| Blob hết hiệu lực/tab đổi | missing, blob-unavailable; capture lại |
| Hai URL cùng byte/cùng URL byte mới | Dedupe resource giống, resource/capture mới khi byte đổi |
| Quota/hủy giữa nhúng | Giữ snapshot gốc; không báo commit thành công |

## 5. Test case, bằng chứng và tiêu chí hoàn thành

Các test đích **chưa chạy**. Những quy tắc tương tự có test doubles cũ phải được kiểm lại trong permission/browser thật.

| ID | Yêu cầu | Thiết lập và kết quả |
|---|---|---|
| 07-TC-01 | 07-REQ-01 | picture/srcset, CSS nhiều URL, base stylesheet: đúng currentSrc/base/usage |
| 07-TC-02 | 07-REQ-02 | Grant/deny/revoke/CDN font mới: xin đúng origin từ click, không credential |
| 07-TC-03 | 07-REQ-03 | Content-Length thiếu/sai, body quá 6 MiB, timeout 12s, HTTP/MIME lỗi: dừng đúng, reason có căn cứ |
| 07-TC-04 | 07-REQ-03/04 | 32 MiB biên và URL trùng byte: dedupe trước cộng, không file cắt |
| 07-TC-05 | 07-REQ-04 | URL trả byte mới, nhúng cặp đã review: resource/capture mới, cặp cũ không đổi |
| 07-TC-06 | 07-REQ-05 | Font subset/system/fallback/CSSOM blocked: phân biệt declaration/load/file |
| 07-TC-07 | 07-REQ-01/06 | Data/blob hết hiệu lực và SVG có script/external URL: đúng giới hạn và không thực thi |
| 07-TC-08 | 07-REQ-04/06 | Hủy/quota/offline: nguồn không đổi, trạng thái thiếu còn trong Studio/ZIP |

Bằng chứng gồm fixture server local có kiểm soát, network log đã lọc, permission UI, asset manifest, hash và replay offline. Hoàn thành khi truy được từng ảnh/font tới file/nguồn, phần thiếu có nguyên nhân và không có thực thi hoặc request mạng từ replay.

## 6. Công việc triển khai cùng phụ thuộc

| ID | Công việc | Phụ thuộc | Trạng thái |
|---|---|---|---|
| 07-WORK-01 | Chuẩn hóa phát hiện URL/font và policy dùng chung | 04–05 | Chưa bắt đầu |
| 07-WORK-02 | Quyền/fetch/stream gates và tiến độ | 03 | Chưa bắt đầu |
| 07-WORK-03 | Resource/dedupe/derivative và hủy | 04 | Chưa bắt đầu |
| 07-WORK-04 | Studio/replay/file export và font evidence | 08–09 | Chưa bắt đầu |
| 07-WORK-05 | Fixture lỗi/byte/quyền/offline | 12 | Chưa bắt đầu |

### Lịch sử thay đổi

| Ngày | Phiên bản | Thay đổi | Ảnh hưởng |
|---|---|---|---|
| 2026-11-26 | 0.1 | Pipeline tài nguyên có giới hạn, hash và provenance | 04–06, 08–12 |
| 2026-11-26 | 0.2 | Bổ sung ranh giới phân tích metadata video và tải tài nguyên | Nối chương 15; không tự tải video/model |
