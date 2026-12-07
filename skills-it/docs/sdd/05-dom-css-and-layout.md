# SDD 05 — Thu thập DOM, CSS và ngữ cảnh bố cục

| Thuộc tính | Giá trị |
|---|---|
| Phiên bản | 0.2 |
| Trạng thái tài liệu | Bản thảo chi tiết |
| Trạng thái triển khai | Collector prototype đã có; các yêu cầu chuẩn hóa dưới đây chưa nghiệm thu |
| Cập nhật | 2026-11-26, Asia/Bangkok |
| Mốc | M1 |
| Phụ thuộc | [03](03-architecture-and-permissions.md), [04](04-data-and-storage.md), phối hợp [06](06-screenshot-and-consistency.md) |
| Bằng chứng | Đọc capture.js; tính đúng DOM/layout trong browser chưa xác minh |

## 1. Mục tiêu, phạm vi và hiện trạng

Thu số đo/cấu trúc của section để AI có căn cứ dựng lại. Dữ liệu đọc từ DOM/CSSOM là **đo được**; dữ liệu bị chặn là **chưa biết**; nhận xét thiết kế sau capture là **suy luận**. Computed style không khôi phục selector, breakpoint hay component React gốc.

[capture.js](../../extension/capture.js) đã đọc rect/computed styles, pseudo, ancestor, currentSrc, font-face và tạo clone. Prototype có cảnh báo Shadow DOM, iframe, fixed/sticky và giới hạn node; chưa có bằng chứng rằng các trường hợp này tái hiện chính xác. Chương này chuẩn hóa hợp đồng và cách diễn giải, không coi collector hiện có là đã đạt mọi yêu cầu.

| ID | Yêu cầu | Liên quan |
|---|---|---|
| 05-REQ-01 | Thu cây, text tĩnh, thứ tự và ID node nội bộ | CAP-02 |
| 05-REQ-02 | Geometry giữ CSS pixel theo viewport, không quy đổi sớm sang bitmap | CAP-03 |
| 05-REQ-03 | Thu computed styles cần cho layout/typography/appearance | VIS-01…05 |
| 05-REQ-04 | Thu ancestor/pseudo có giới hạn và nêu phần chưa hỗ trợ | CAP-02/04 |
| 05-REQ-05 | Không lấy form values hoặc hành vi thực thi vào replay | CAP-06 |
| 05-REQ-06 | Giới hạn và thay đổi DOM được ghi nhận, không cắt cây âm thầm | CAP-05 |

## 2. Hành vi mong muốn và luồng xử lý

### 2.1. Thu một section

1. Kiểm tra root còn connected, đúng main frame/document/token. Root có width/height bằng 0 không tạo capture chuẩn.
2. Đếm phần tử trong subtree, gồm root; mốc đích dùng giới hạn bảo thủ 1.000 phần tử trước serialize, không chỉ đếm node đã render. Quá giới hạn thì yêu cầu chọn vùng nhỏ hơn, không lưu cây bị cắt như đầy đủ.
3. Bắt đầu observation theo chương 06; đo root và viewport trước duyệt.
4. Duyệt preorder; tạo ID nội bộ `n0`, `n1`… và parentId. ID chỉ có nghĩa trong snapshot, không làm selector nhận diện giữa hai lần chụp.
5. Thu text-run/leaf text và thuộc tính an toàn, rect, styles, asset references, pseudos và scroll. Không nhân đôi toàn bộ text subtree ở mỗi parent.
6. Thu tối đa 8 ancestor gần nhất tới document root; cảnh báo nếu chain dài hơn. Không lấy nội dung sibling ngoài section.
7. Tạo clone an toàn không chạm layout nguồn. Đọc lại root/viewport và kết thúc observation cùng screenshot, không tự kết luận chỉ từ rect không đổi.

### 2.2. Dữ liệu cần đo

| Nhóm | Dữ liệu và cách hiểu |
|---|---|
| Geometry | Rect x/y/width/height/top/right/bottom/left theo viewport; giữ số âm/thập phân. Rect toàn phần khác phần nhìn thấy sau clip |
| Box/layout | display, box-sizing, width/min/max, padding/margin, gap, flex direction/wrap/order/alignment, grid tracks/placement, overflow và position/insets |
| Typography | family, size, weight, style, line-height, letter-spacing, white-space, transform/decoration, alignment và writing direction; Unicode giữ nguyên |
| Appearance | Background/color/image/gradient, border/radius, shadow, opacity, transform/origin, filter, clip/mask khi browser cho đọc |
| Scroll | scrollLeft/Top, scrollWidth/Height, clientWidth/Height; ghi số đo, không chạy script phục hồi scroll của trang nguồn |
| Pseudo | `::before`, `::after`, `::marker` khi đọc được content/styles có ý nghĩa; không tạo rect pseudo giả |
| Ancestor | Kích thước, layout/containing block, transform/filter/perspective, opacity, overflow/clipping, background và inherited typography cần giải thích section |

Giữ computed values thu được, kể cả `auto`, transform matrix hoặc grid track đã resolve. CSS custom properties hữu ích được thu khi đọc được vào map style theo chapter 04, nhưng không tuyên bố đã tìm ra design tokens gốc. Thống kê màu/font là thống kê quan sát, không là design system đã được xác nhận.

### 2.3. Giới hạn hỗ trợ

- Light DOM main frame là phạm vi chính. `script/style/link/meta/base/noscript/template/iframe/object/embed` không trở thành phần tử thực thi trong clone. Tham chiếu stylesheet được thu riêng theo chương 07.
- Host có Shadow DOM được ghi nhận; bản đầu không flatten slots/closed shadow thành cấu trúc tưởng tượng. Custom element có thể đổi thành container an toàn, cảnh báo khi appearance phụ thuộc shadow.
- Canvas đọc được có thể lưu ảnh theo giới hạn asset; canvas tainted/WebGL/video không phục hồi scene graph/chuyển động. Screenshot vẫn có diện mạo, còn structural coverage có giới hạn.
- SVG giữ namespace, safe paths và ID nội bộ; `use` chỉ resolve fragment trong subtree đã thu. External/missing fragment tạo warning, không tải document ngoài tự động.
- Root/ancestor transform, sticky, clipping, scroll nội bộ và animation phải có warning khi renderer chưa tái hiện đầy đủ. Đo rect không chứng minh clone giữ đúng containing block.

### 2.4. Nội dung nhạy cảm và clone

Thu text tĩnh/nhãn nhưng bỏ giá trị input/textarea/select, password, hidden và file input, form action và event handler. Không clone script, executable URL, contenteditable state như một bản backup dữ liệu người dùng. Thuộc tính chỉ theo allowlist cần cho hình thức/semantic; URL đi qua chính sách chương 07. Text/aria/title vẫn có thể riêng tư, nên CAP-06 luôn yêu cầu xem trước khi chia sẻ.

Không click, submit, gọi function website, tự scroll hoặc thay nội dung để lấy dữ liệu. Các thao tác UI do người dùng chuẩn bị trước capture.

## 3. Dữ liệu, API/thông điệp và trách nhiệm module

Node, ancestor và warning dùng đúng [chương 04 mục 3.6–3.8](04-data-and-storage.md). Node có `assetIds`; Asset có `nodeIds` để đi từ số đo tới nguồn ảnh/font. `font-family` khai báo không chứng minh glyph dùng font nào; chương 07 giữ bằng chứng font riêng.

| Module | Trách nhiệm |
|---|---|
| Content collector | Đọc DOM/CSS, clone an toàn, observation và phát hiện unsupported |
| Contract validator | Kiểm tra preorder/parent/finite geometry/giới hạn, không đoán trường thiếu |
| Worker | Xác minh sender/document và điều phối screenshot, không tự tin tab ID trong payload |
| Studio/renderer | Trình bày số đo/giới hạn và render inert; không gọi clone là source code gốc |

Gửi snapshot bằng `COMPLETE_CAPTURE` trong job/token theo chương 03; tối đa 32 MiB JSON trước gửi. Giá trị CSS/text là dữ liệu không đáng tin; escape theo ngữ cảnh HTML/CSS, không đưa vào template chỉ dẫn AI không phân định.

### 3.1. Collector audit và collector capture

[Chương 14](14-page-design-analysis.md) thêm inventory tối đa 5.000 phần tử/200 style candidates, không phải tăng Capture từ 1.000 node. Capture vẫn thu snapshot đầy đủ trong giới hạn riêng; audit chỉ đo bộ thuộc tính chọn lọc và không lấy body text/form values đại trà. Hai collector dùng lại safe URL/geometry/sanitization nhưng khác coverage/contract. NodeKey audit thuộc documentSessionId và không tự map thành ID node Capture; chỉ liên kết khi cùng node đã được đo và có reference rõ.

## 4. Trường hợp lỗi, giới hạn và phục hồi

| Tình huống | Hành vi |
|---|---|
| Quá 1.000 phần tử/32 MiB JSON | Dừng và nêu giới hạn, không cắt âm thầm |
| Root bị xóa/thay thế, document đổi | Hủy kết quả và chọn lại |
| Text/style/layout đổi khi đang thu | Readiness changed/uncertain theo chương 06, không nhận là đầy đủ ổn định |
| CSSOM khác origin không đọc được | Giữ computed styles, ghi thiếu rule nguồn; chương 07 có thể xin quyền tải stylesheet |
| Ancestor ngoài 8 cấp | Giữ 8 gần nhất, warning chain bị giới hạn |
| Pseudo/thuộc tính riêng lẻ không đọc được | Null/thiếu có warning, không invent rect/style |
| Shadow/iframe/canvas/video | Structural coverage có giới hạn; không ghi phục hồi đầy đủ chỉ vì có ảnh |
| Clone có URL hoặc thuộc tính nguy hiểm | Bỏ theo allowlist, ghi ảnh hưởng nếu làm mất nội dung quan trọng |

## 5. Test case, bằng chứng và tiêu chí hoàn thành

Tất cả test mới **chưa chạy**. Lưu fixture, snapshot, browser version và ảnh gốc/replay để kiểm tra các node đại diện.

| ID | Yêu cầu | Kịch bản và kết quả mong muốn |
|---|---|---|
| 05-TC-01 | 05-REQ-01/03 | Flex wrap/order và grid track: tree/style phản ánh đúng viewport, không suy breakpoint |
| 05-TC-02 | 05-REQ-01/03 | Việt/Anh/emoji/fallback: Unicode và thứ tự giữ đúng; không tự gán font glyph |
| 05-TC-03 | 05-REQ-04 | Pseudo text/ảnh/counter và ancestor transform/overflow: có dữ liệu hoặc warning đúng |
| 05-TC-04 | 05-REQ-06 | 1.000/1.001 phần tử và snapshot quá byte: biên xử lý đúng, không có cây cắt ngầm |
| 05-TC-05 | 05-REQ-04 | CSSOM cross-origin, SVG use ngoài subtree, shadow/iframe: giới hạn hiện ở metadata và Studio |
| 05-TC-06 | 05-REQ-05 | Form canary, executable URL/handler/script: không có hành vi hoặc giá trị bị cấm trong export |
| 05-TC-07 | 05-REQ-06 | Root đổi/text mutate/navigation: không chấp nhận snapshot pha document hoặc ghi stable sai |
| 05-TC-08 | 05-REQ-02 | Fractional/negative rect và scroll container: số đo không bị biến thành phần clip |

Hoàn thành khi collector có validator và fixture, nguồn đo/giới hạn phân biệt được trong Studio/ZIP, và browser QA chứng minh tính đúng ở các case được hỗ trợ. Không nghiệm thu độc lập với screenshot chương 06.

## 6. Công việc triển khai cùng phụ thuộc

| ID | Công việc | Phụ thuộc | Trạng thái |
|---|---|---|---|
| 05-WORK-01 | Chuẩn hóa node/style/pseudo/ancestor và sanitization | 04 | Chưa bắt đầu |
| 05-WORK-02 | Observation/giới hạn/token chống kết quả cũ | 03, 06 | Chưa bắt đầu |
| 05-WORK-03 | Liên kết asset và warning với UI/export | 07–09 | Chưa bắt đầu |
| 05-WORK-04 | Chạy fixture, structural assertions và browser QA | 12 | Chưa bắt đầu |

### Lịch sử thay đổi

| Ngày | Phiên bản | Thay đổi | Ảnh hưởng |
|---|---|---|---|
| 2026-11-26 | 0.1 | Thu dữ liệu và structural coverage cho section | 04, 06–09, 12 |
| 2026-11-26 | 0.2 | Tách inventory phân tích trang khỏi collector capture đầy đủ | Nối chương 14 và 17; không đổi ngân sách capture |
