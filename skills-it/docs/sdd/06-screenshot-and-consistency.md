# SDD 06 — Screenshot và tính nhất quán của lần chụp

| Thuộc tính | Giá trị |
|---|---|
| Phiên bản | 0.3 |
| Trạng thái tài liệu | Bản thảo chi tiết |
| Trạng thái triển khai | Crop, hậu kiểm và readiness đã kiểm trên Chromium. Capture v2 lưu environment và resource, có lease screenshot theo phiên. |
| Cập nhật | 2026-11-28, Asia/Bangkok |
| Mốc | M1 |
| Phụ thuộc | [03](03-architecture-and-permissions.md), [04](04-data-and-storage.md), [05](05-dom-css-and-layout.md) |
| Bằng chứng | [Readiness Chromium và regression](../workflow/tasks/M1-READINESS.md) · [Chrome/Edge và zoom](../workflow/tasks/CAPTURE-BROWSER-ZOOM.md) |

## 1. Mục tiêu, phạm vi và hiện trạng

Ảnh tham chiếu phải cùng nguồn và trạng thái với lần đo, có thông số căn crop. `stable` chỉ là không phát hiện thay đổi bằng các phép quan sát đã định nghĩa, không phải lời bảo đảm mọi pixel trang đã đóng băng.

[background.js](../../extension/background.js) hiện crop bằng bitmap thực, kiểm tra active tab/geometry và throttle; [capture.js](../../extension/capture.js) chờ font/ảnh có timeout rồi đo. Guard geometry hiện không bắt mọi đổi text/style/animation. Chrome `captureVisibleTab` chỉ chụp phần đang nhìn thấy, cần activeTab hoặc quyền phù hợp và có giới hạn 2 lần/giây. [Chrome Tabs](https://developer.chrome.com/docs/extensions/reference/api/tabs#method-captureVisibleTab).

| ID | Yêu cầu | Kết quả |
|---|---|---|
| 06-REQ-01 | DOM/ảnh thuộc cùng tab/main document/root | Không ghép bằng chứng từ nguồn khác |
| 06-REQ-02 | Readiness có timeout và observation rõ | Chờ hết giờ không tự là ready |
| 06-REQ-03 | Crop theo bitmap/viewport thực | Không mặc định scale bằng DPR |
| 06-REQ-04 | Partial và điều kiện chụp đi cùng ảnh | Không nghiệm thu toàn section từ ảnh thiếu |
| 06-REQ-05 | Không tự sửa trạng thái trang để giả ổn định | Animation/hover có giới hạn được nêu |
| 06-REQ-06 | Full viewport bitmap chỉ sống tạm | Chỉ PNG crop được lưu/xuất |

## 2. Hành vi mong muốn và luồng xử lý

Capture v2 ghi readiness, environment và resource trong projection theo chương 04. Khi geometry, viewport, zoom hoặc scroll đổi từ mốc snapshot tới hậu kiểm, bản lưu chỉ giữ dữ liệu chẩn đoán. Nếu phần chuẩn bị hết thời gian mà vị trí còn đổi, giữ tín hiệu đó trong chẩn đoán. Khi chỉ thấy DOM đổi và crop vẫn căn được, ảnh dùng để tham khảo. Export v1 đọc bản cũ theo hợp đồng legacy và mang giới hạn qua warnings.

### 2.1. Readiness trong tối đa 5 giây

1. Xác minh tab active/document/root; ghi environment chương 04, viewport và zoom. Pinch zoom với visualViewport scale khác 1 chưa hỗ trợ core: yêu cầu trở về scale 1. Browser page zoom được ghi và hỗ trợ theo ma trận QA.
2. Quan sát `document.fonts.ready` nếu có; các ảnh trong section gồm root nếu root là ảnh, dựa `complete`, `naturalWidth` và `decode()` nếu API hỗ trợ.
3. Đo root ít nhất 3 lần cách nhau tối thiểu 100 ms. Cạnh rect thay đổi hơn 0,5 CSS px là geometry change. Đây là ngưỡng quan sát, không dung sai nghiệm thu hình ảnh.
4. Quan sát mutation trong subtree, scroll/resize và root replacement. Content-changing animation/video/canvas hoặc thay style nghi ngờ ngoài observer tạo warning; không suy ổn định chỉ vì không có MutationObserver event.
5. Kết thúc chờ tối đa 5.000 ms từ lúc chuẩn bị; font/ảnh thiếu hoặc lỗi/timeout làm uncertain, không chờ vô hạn các tài nguyên ngoài section.
6. Trước khi thu DOM, tìm khoảng yên 150 ms cho hộp vùng, viewport và cuộn. Phần này dùng tối đa 600 ms của ngân sách còn lại. Khi đạt khoảng yên, dùng số đo hiện tại làm mốc snapshot. Theo dõi root/document xuyên suốt. Sau mốc snapshot, tín hiệu dịch chuyển vẫn được giữ tới hậu kiểm.

### 2.2. Đo, chụp, hậu kiểm

1. Thu DOM/CSS trong observation window; ghi snapshotAt và root rect.
2. Gỡ picker overlay/label, chờ hai animation frame. Không tắt animation trang, đổi scroll hoặc gọi function website.
3. Worker giữ capture lease và throttle 560 ms giữa screenshot. Sau khoảng chờ kiểm tra lại active tab, document/token, viewport, scroll và root.
4. Gọi API screenshot, decode kích thước bitmap; đo hậu kiểm ngay sau đó trong cùng job. Tab/document/root replacement làm fail và bỏ ảnh tạm.
5. Crop theo mục 2.4; ghi screenshotAt và kết quả observation. Full viewport bitmap được close/release sau crop, không đưa vào IndexedDB hoặc log.
6. Lưu record/resources theo transaction. Khôi phục UI extension trong finally; ảnh có overlay không được gọi là reference đúng.

Screenshot lỗi phải capture lại cả DOM và ảnh; không gắn ảnh chụp muộn vào snapshot DOM cũ.

### 2.3. Kết luận readiness

| Status | Điều kiện và phạm vi |
|---|---|
| `stable` | Có đủ mẫu; font/ảnh cần chờ hoàn thành; không phát hiện mutation/layout/scroll/viewport change trong cửa sổ đo/chụp; không có nội dung động chưa kiểm chứng thiết yếu |
| `uncertain` | Timeout/API thiếu/ảnh lỗi/nội dung động không chứng minh ổn định; chưa có bằng chứng chắc chắn DOM và ảnh lệch |
| `changed` | Phát hiện đổi text/style/geometry/scroll/viewport trong lần lấy bằng chứng nhưng vẫn đúng document/root; chỉ giữ làm dữ liệu chẩn đoán/tham khảo |

Nếu đúng document và dữ liệu còn đọc được, uncertain/changed được lưu có nhãn giới hạn và cho xuất; không đưa vào comparable. Sai document/tab/root thì job thất bại, không lưu capture pha nguồn. UI không cho ghi đè status thành stable bằng checkbox người dùng.

### 2.4. Phép crop

Gọi selection rect `R`, viewport CSS `V=[0,width]×[0,height]`, bitmap thật `B`. `clipCss=R∩V`. Giữ `selection.rect` toàn phần, không thay bằng clip. `scaleX=B.width/V.width`, `scaleY=B.height/V.height`; không lấy trực tiếp DPR để crop.

```text
left   = clamp(floor(clipCss.x * scaleX), 0, B.width)
top    = clamp(floor(clipCss.y * scaleY), 0, B.height)
right  = clamp(ceil((clipCss.x + clipCss.width) * scaleX), 0, B.width)
bottom = clamp(ceil((clipCss.y + clipCss.height) * scaleY), 0, B.height)
cropBitmapWidth  = right - left
cropBitmapHeight = bottom - top
```

Giao rỗng hoặc crop không dương thì không tạo PNG. Đánh `partial` khi R không nằm trọn V; partial chỉ xét viewport, không khẳng định không bị overlay khác che. Không kéo giãn crop; `bitmapWidth/Height` giữ kích thước viewport bitmap, còn `cropBitmapWidth/Height` là PNG crop. Rounding floor/ceil là chính sách đích cần test riêng, khác cách round một số phép toán của prototype.

Khi browser zoom tạo kích thước CSS lẻ, dùng chiều visualViewport để cắt nếu scale là 1, offset bằng 0 và số đo đó làm tròn về đúng chiều viewport layout đã ghi. Điều này giữ đủ pixel cho vùng sát biên. Các ảnh đã lưu dùng quy tắc viewport nguyên vẫn được xác minh theo quy tắc cũ.

## 3. Dữ liệu, API/thông điệp và trách nhiệm module

Readiness, environment, screenshot đúng [chương 04](04-data-and-storage.md); không lưu trường song song mang nghĩa khác. `rendererSessionId` ở `chrome.storage.session` giữ qua worker restart, đổi khi phiên browser kết thúc. Phiên bản OS/browser thiếu không được lấy từ máy hiện tại để điền capture cũ.

| Module | Trách nhiệm |
|---|---|
| Collector | Observe root/font/ảnh/geometry, loại overlay và hậu kiểm |
| Worker | Kiểm tra nguồn, zoom, throttle và screenshot API |
| Crop module | Decode/clip/PNG, close bitmap và tính digest resource |
| Repository | Commit snapshot và ảnh crop, không full bitmap |
| Studio/comparator | Trình bày partial/readiness và kiểm eligibility |

`COMPLETE_CAPTURE` có job/token; không tin viewport client gửi nếu worker đo lại khác. Observations là bằng chứng hữu hạn; không có public API tuyên bố “mọi animation đã dừng”.

### 3.1. Snapshot tĩnh khác checkpoint chuyển động

[Chương 16](16-animation-and-motion-observation.md) có ObservationCheckpoint với requested/sample/screenshot times và uncertainty, không tạo Capture stable giả. Một trang đang animation có thể cho observation hợp lệ dù static readiness uncertain/changed; không tự nới comparable của chương 10. Marker PNG chỉ khi user action/quyền nguồn hợp lệ, tối đa 3 ảnh/1Hz/8 MiB tổng; không quay tab hoặc chụp 4K liên tục. Moving geometry/partial là limitation, không khẳng định một frame atomic giữa DOM và screenshot. Rate limiter screenshot dùng chung worker cho capture và marker.

## 4. Trường hợp lỗi, giới hạn và phục hồi

| Tình huống | Hành vi |
|---|---|
| Timeout font/ảnh, decode ảnh hỏng | uncertain và lý do; người dùng chờ/chụp lại |
| R vượt viewport | Crop giao và partial; không tự scroll/stitch |
| R hoàn toàn ngoài viewport | Dừng capture chuẩn, yêu cầu đưa vùng vào màn hình; dữ liệu chẩn đoán không có ảnh nếu được giữ phải ghi rõ |
| Đổi tab/document/root | Fail, bỏ ảnh, chọn lại |
| Scroll/resize/layout/text đổi | changed; chỉ dùng chẩn đoán/tham khảo |
| CSS animation/canvas rect không đổi | Nêu giới hạn và uncertain nếu nội dung thiết yếu chưa kiểm chứng |
| Pinch zoom hoặc bitmap không ánh xạ được | Lỗi chưa hỗ trợ/ảnh, không đoán scale |
| Screenshot bị từ chối/quá tần suất | Báo lỗi và cho thử lại, không loop chụp nền |
| Hủy/worker stop | Không commit kết quả muộn; giữ ảnh cũ hợp lệ và khôi phục picker nếu có thể |

## 5. Test case, bằng chứng và tiêu chí hoàn thành

Phạm vi Chromium hiện có bằng chứng cho font/ảnh lỗi và timeout ảnh (06-TC-03), đổi text/cuộn/thay root hoặc document (06-TC-04), animation còn chạy (06-TC-05), overlay picker và giải phóng observer (một phần 06-TC-06). [Báo cáo kiểm thử](../workflow/tasks/M1-READINESS.md). Các ma trận browser/zoom, phiên môi trường, canvas/video và tình huống hủy khác tiếp tục theo bảng dưới.

| ID | Yêu cầu | Thiết lập và kết quả |
|---|---|---|
| 06-TC-01 | 06-REQ-03 | DPR 1/2, zoom 80/100/125%: marker crop đúng, scale từ bitmap và metadata đúng |
| 06-TC-02 | 06-REQ-03/04 | Fractional rect, sát biên, section quá rộng/cao: floor/ceil/clamp và partial đúng |
| 06-TC-03 | 06-REQ-02 | Font/ảnh chậm, lỗi decode, API unavailable: timeout không stable |
| 06-TC-04 | 06-REQ-01/02 | Text mutation/scroll/resize giữa đo và chụp: changed; navigation/tab/root đổi: fail |
| 06-TC-05 | 06-REQ-05 | Animation đổi màu/canvas/video, hover biến mất: không giả định đã đóng băng |
| 06-TC-06 | 06-REQ-01/06 | Overlay, hủy, API fail: ảnh không lẫn picker/full bitmap, finally giải phóng |
| 06-TC-07 | 06-REQ-02 | Restart worker rồi restart browser: session ID giữ/đổi đúng |
| 06-TC-08 | 06-REQ-04 | Legacy thiếu environment/readiness, pinch zoom: unknown hoặc lỗi rõ, không nâng comparable |

Bằng chứng: fixture marker, crop PNG, metadata, browser/OS/zoom/DPR, ảnh/recording thao tác và kết quả so cạnh bằng mắt. Hoàn thành khi browser thật xác minh crop, các status tái lập được và chapter 10 sử dụng đúng chúng.

## 6. Công việc triển khai cùng phụ thuộc

| ID | Công việc | Phụ thuộc | Trạng thái |
|---|---|---|---|
| 06-WORK-01 | Readiness window và environment thu đúng nguồn | 03–05 | Capture v2 có bằng chứng Chromium trong phạm vi fixture |
| 06-WORK-02 | Crop/hậu kiểm/resource và giải phóng bitmap | 04 | Capture v2 đã kiểm transaction với Crop PNG |
| 06-WORK-03 | UI/export cảnh báo và preflight | 08–10 | Studio và warnings v1 đã kiểm, preflight v2 còn mở |
| 06-WORK-04 | Ma trận browser/DPR/zoom và nội dung động | 12 | Chrome/Edge 100% và 125%, Chromium DPR 2 đã kiểm; nội dung động theo ca readiness/observation |

### Lịch sử thay đổi

| Ngày | Phiên bản | Thay đổi | Ảnh hưởng |
|---|---|---|---|
| 2026-11-26 | 0.1 | Readiness, môi trường và crop đích | 04, 08–12 |
| 2026-11-26 | 0.2 | Tách checkpoint chuyển động khỏi ảnh capture ổn định; dùng chung giới hạn chụp | Nối chương 16 và 18 |
| 2026-11-28 | 0.3 | Ưu tiên số đo CSS lẻ tương ứng ở crop, giữ phép xác minh crop cũ | Capture v2 ở zoom và preflight cặp tĩnh |
