# SDD 15 — Media, video và bằng chứng chất lượng 4K

| Thuộc tính | Giá trị |
|---|---|
| Phiên bản | 0.1 |
| Trạng thái tài liệu | Bản thảo chi tiết |
| Trạng thái triển khai | Prototype chỉ giữ khung/poster video trong replay; chưa có media analysis |
| Cập nhật | 2026-11-26, Asia/Bangkok |
| Mốc | A1 metadata; A2 quan sát media theo thời gian |
| Phụ thuộc | [04](04-data-and-storage.md), [14](14-page-design-analysis.md), [16](16-animation-and-motion-observation.md), [18](18-recommendations-and-motion-qa.md) |
| Bằng chứng | API metadata đã đối chiếu tài liệu chính thức; mọi test mới chưa chạy |

## 1. Mục tiêu, phạm vi và hiện trạng

Phát hiện video tham gia thiết kế trang, cách đặt/crop, nguồn đang chọn và kích thước đã đo; đề xuất cách dựng lại có căn cứ. Phân giải là đặc tính của dữ liệu quan sát được, không là chứng nhận chất lượng, bitrate, HDR hoặc file gốc.

Trong [capture.js](../../extension/capture.js), video được thay bằng khung/poster cho replay tĩnh. Đó không phải bộ nhận diện 4K, stream, timeline hoặc hoạt động media. Chương này bổ sung detector chỉ đọc, không tự tải hay điều khiển phát.

| ID | Yêu cầu | Tiêu chí |
|---|---|---|
| 15-REQ-01 | Đọc metadata và CSS video đang có | Không gọi load/play/pause/seek để có thêm dữ liệu |
| 15-REQ-02 | Tách kích thước CSS, intrinsic và media frame | Không dùng width hiển thị để xác nhận 4K |
| 15-REQ-03 | Kích thước/chất lượng có nguồn và thời điểm | Adaptive stream không bị ghi là luôn 4K |
| 15-REQ-04 | Nguồn runtime/stream/iframe có giới hạn đúng | Không gọi blob URL là file MP4 gốc |
| 15-REQ-05 | Gợi ý dùng video/CSS/poster từ bằng chứng | Đề xuất reduced motion khác với hành vi nguồn đã đo |
| 15-REQ-06 | Detector không tăng tải network hoặc ghi frame 4K nền | Metadata tách khỏi asset download pipeline |

## 2. Hành vi mong muốn và luồng xử lý

### 2.1. Quét nhẹ

Với tối đa 50 phần tử video trong coverage chương 14, ưu tiên vùng chọn/visible, đọc:

- Rect hiển thị, object-fit/object-position, aspect ratio, clipping, opacity và transform.
- src/source candidates/currentSrc/poster đã lọc; giữ nguồn khai báo và nguồn đang chọn riêng.
- autoplay/loop/muted/controls/playsinline/preload khai báo và paused/ended/readyState/networkState/currentTime runtime.
- videoWidth/videoHeight, duration và error nếu browser đã có metadata.

Không thay src/preload/volume, không gọi load hoặc thao tác control. Width/height bằng 0 là chưa biết; không dùng poster/tên file/CSS để đoán. Autoplay attribute không chứng minh video thực sự đang phát.

### 2.2. Hai nguồn kích thước

| Nguồn | Ý nghĩa | Cách ghi |
|---|---|---|
| CSS rect/width/height | Kích thước phần tử hiển thị | CSS px, phục vụ layout/crop |
| videoWidth/videoHeight | Kích thước nội tại theo HTML video | intrinsic CSS px, source API và thời điểm |
| requestVideoFrameCallback width/height | Kích thước visible decoded frame | media pixels, callback timestamp/mediaTime |

Hai cặp intrinsic và frame metadata có thể khác với video pixel không vuông; giữ cả hai, không lấy số lớn hơn làm chuẩn. [videoWidth](https://developer.mozilla.org/en-US/docs/Web/API/HTMLVideoElement/videoWidth), [requestVideoFrameCallback](https://developer.mozilla.org/en-US/docs/Web/API/HTMLVideoElement/requestVideoFrameCallback).

Phân loại exact-dimensions-v1 cho từng cặp đo riêng:

| Cặp chính xác | Nhãn |
|---|---|
| 3840×2160 / 2160×3840 | UHD 4K ngang / dọc |
| 4096×2160 / 2160×4096 | DCI 4K ngang / dọc, nhãn kích thước không là chứng nhận chuẩn sản xuất |
| Một chiều bằng 0 hoặc null | Chưa xác định |
| Cặp khác | Hiển thị cặp chính xác, không gán nhãn exact UHD/DCI 4K |

3840×1600 hoặc kích thước 8K không được ép thành UHD 3840×2160; việc không khớp nhãn exact không có nghĩa nội dung đó chắc chắn không được gọi là 4K theo ngữ cảnh khác. Tên file 4k/2160p, poster lớn, player menu hoặc canPlayType chỉ là hint không chứng minh chất lượng đang phát.

### 2.3. Quan sát có chủ đích

Trong ObservationSession chương 16, nghe metadata/resize/playing/pause/waiting/ended/error/nguồn đổi; lưu các mốc thực, không ghi đè kích thước trước. Nếu API frame callback có, chỉ quan sát tối đa 4 video visible, phát tối đa 1 mẫu metadata/giây/video; không đọc pixel và không callback-loop theo mọi frame. Không callback khi video không tự phát; thiếu mẫu có reason.

Ví dụ minh họa: lúc 1,2s intrinsic 1920×1080; lúc 5,6s intrinsic 3840×2160; lúc 5,7s frame 3840×2160. Kết luận đúng là “đã quan sát kích thước này ở mốc đó”, không “luôn 4K/chất lượng tối đa”. Source change tạo evidence mới. Duration Infinity được codec dữ liệu chung ghi là infinite, không tự kết luận livestream.

Studio có mục **Sự kiện video** và cột khung video đọc hai loại số đo riêng. Kiểm Chromium đã chạy clip 720p và UHD thật, đổi nguồn file do fixture thực hiện, giữ thời điểm/thứ tự quan sát trong ZIP. Fixture MediaSource cũng kiểm việc đổi kích thước khi currentSrc giữ nguyên. Hai player HLS/DASH đã thử từ 360p lên 720p khi bỏ trần bitrate trong loopback. [Đổi nguồn](../workflow/tasks/A2-VIDEO-SOURCE-EVENTS.md) · [MediaSource](../workflow/tasks/A2-VIDEO-ADAPTIVE-QA.md) · [Player](../workflow/tasks/A2-STREAM-PLAYERS-QA.md).

Không đọc pixel hoặc frame bằng drawImage(video,...), getImageData, captureStream/MediaRecorder hoặc trích segment để nhận diện; chỉ metadata/sự kiện. Nhãn kích thước không chứng minh nội dung không bị upscale hoặc độ nét 4K thực. Không tính FPS mã hóa từ số callback; compositor, refresh rate, scheduling và tab nền ảnh hưởng số callback nhận được. Cleanup listener/callback/timer khi stop, node detach, tab hidden/navigation hoặc hết thời hạn; không thay trạng thái phát của trang.

### 2.4. Nguồn và giới hạn

currentSrc là nguồn phần tử đã chọn, không chứng minh byte gốc hoặc mọi rendition. blob chỉ cho biết URL runtime; không đủ xác nhận MSE. URL .m3u8/.mpd là hint manifest, không tự fetch manifest/segment/variant. DRM/iframe/canvas chỉ ghi phần thực sự quan sát được; không can thiệp cơ chế bảo vệ.

Không thấy video tag không chứng minh không có video: có thể ở iframe/canvas/shadow chưa đọc được. Vùng media bị che hoặc ngoài viewport có metadata nhưng chưa có bằng chứng chuyển động nhìn thấy.

## 3. Dữ liệu, API/thông điệp và trách nhiệm module

Dùng PageAnalysis/Evidence/DesignFinding của [chương 04](04-data-and-storage.md), không thêm data video lớn vào Capture. Mỗi evidence có nodeKey, api/property/value/unit, tMs và source measurement. URL data/blob không được ghi nguyên payload/token; sourceType giữ loại, URL private được null và reason.

| Nhóm metadata | Yêu cầu |
|---|---|
| Source/geometry | Giá trị đã lọc, frame/main-document coverage, crop/layout styles |
| Declared/runtime | Tách autoplay config và paused thực; không gộp chúng |
| Intrinsic/frame dimensions | Hai source độc lập, exact label và timestamp |
| Playback observations | State change thực và mediaTime; không ghi audio/video bytes |
| Limitation | API unavailable/metadata missing/iframe boundary/track limit/hidden gap |

Media inspector đọc DOM; observation controller giữ lifecycle; coordinator hợp nhất evidence; rule engine chương 18 đề xuất. Việc lưu analysis mới và observation bất biến không sửa Capture gốc. Retry detector tạo analysis mới hoặc evidence trong phiên đang mở, không ghi vào report đã lưu.

Đề xuất local: video cover → video+container/crop đã đo; video trong flow → aspect-ratio theo bằng chứng; poster đã có → trạng thái chờ; loop/muted/autoplay khai báo → giữ yêu cầu và kiểm runtime; giảm chuyển động → lựa chọn poster/nút phát ghi rõ là đề xuất mới nếu trang chưa có.

## 4. Trường hợp lỗi, giới hạn và phục hồi

| Tình huống | Hành vi |
|---|---|
| Metadata chưa có/lazy video | Unknown; không ép tải |
| Không hỗ trợ frame callback | Tiếp tục metadata/event, ghi thiếu frame evidence |
| Intrinsic/frame dimensions khác | Hiển thị hai nguồn, không tự sửa hoặc báo video hỏng |
| Nguồn chất lượng đổi | Giữ timeline và giới hạn kết luận tại từng mốc |
| Source blob/manifest/DRM không rõ | Hint/unknown; không tải hay gán file gốc |
| Iframe/shadow/canvas không đọc nội dung | Coverage boundary, không kết luận vắng media |
| Node detach/tab hidden/interrupted | Đóng track/gap, hủy callback và reference |
| Hơn 50 video hoặc hơn 4 frame tracks | Coverage partial, giữ số đã xét và bỏ qua |

6 MiB/asset của chương 07 vẫn dành pipeline tài nguyên hiện có; không áp nó như quyền tải tự động video, segment, poster hoặc frame 4K. Analysis/observation không download media; nguồn file thiếu được đưa vào danh sách cần người dùng cung cấp. 4K recognition không là phép đo độ sắc nét thực hoặc bandwidth.

## 5. Test case, bằng chứng và tiêu chí hoàn thành

Các test sau **chưa chạy**. Dùng fixture local với metadata/source do harness kiểm soát và log network xác nhận extension không gây tải/phát thêm.

| ID | Kịch bản | Kết quả |
|---|---|---|
| 15-TC-01 | Metadata 0, lazy preload none | Unknown, không load/play |
| 15-TC-02 | CSS 3840×2160 nhưng video 1280×720 | Không xác nhận 4K từ CSS |
| 15-TC-03 | Các cặp exact UHD/DCI ngang/dọc và cinematic/8K | Nhãn exact đúng source, không biến dimensions khác thành UHD |
| 15-TC-04 | Video anamorphic, intrinsic/frame khác, API frame thiếu | Hai giá trị riêng và giới hạn đúng |
| 15-TC-05 | Adaptive 1080→UHD rồi đổi source | Evidence theo thời gian, không always/max quality claim |
| 15-TC-06 | Autoplay bị chặn, paused, duration infinite | Config/runtime và codec dữ liệu đúng |
| 15-TC-07 | Blob/MSE hint/iframe/DRM/canvas | Không tạo file MP4 gốc, download hoặc kết luận phủ định |
| 15-TC-08 | Hơn 50 video/4 track, hidden/stop/node thay | Budget và cleanup đúng, không leak callback |
| 15-TC-09 | URL nhạy cảm, export, reduced-motion suggestion | Giữ privacy/tier và không tự điều khiển phát |

Hoàn thành khi Chrome thật xác minh metadata, không can thiệp playback/network và Studio/brief nói cùng một mức bằng chứng. Fixture logic không thay QA phát video thực; video 4K test cần asset có quyền và máy đủ khả năng decode, không mặc định đã đo vì fixture có tên 4k.

## 6. Công việc triển khai cùng phụ thuộc

| ID | Công việc | Phụ thuộc | Trạng thái |
|---|---|---|---|
| 15-WORK-01 | Media snapshot/value codec/exact dimensions classifier | 04, 14 | Chưa bắt đầu |
| 15-WORK-02 | Runtime events/frame metadata có budget/cleanup | 16 | PASS cho sự kiện video, đổi nguồn local và đổi rendition MediaSource trong Chromium |
| 15-WORK-03 | Media findings/Studio/local recommendations/export | 18 | Chưa bắt đầu |
| 15-WORK-04 | Video/stream/lazy/permission fixtures và Chrome QA | 12, 18 | Chưa bắt đầu |

### Lịch sử thay đổi

| Ngày | Phiên bản | Thay đổi | Ảnh hưởng |
|---|---|---|---|
| 2026-11-26 | 0.1 | Phân tích media và giới hạn bằng chứng 4K | 04, 07, 14, 16, 18 |
