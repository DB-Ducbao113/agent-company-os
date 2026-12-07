# SDD 08 — Replay và màn hình kiểm tra capture

| Thuộc tính | Giá trị |
|---|---|
| Phiên bản | 0.2 |
| Trạng thái tài liệu | Bản thảo chi tiết |
| Trạng thái triển khai | Studio/reference/replay/data hiện có; chức năng quản lý và kiểm tra đích chưa nghiệm thu |
| Cập nhật | 2026-11-26, Asia/Bangkok |
| Mốc | M1; kết nối M2 |
| Phụ thuộc | [04](04-data-and-storage.md), [05](05-dom-css-and-layout.md), [06](06-screenshot-and-consistency.md), [07](07-assets-and-fonts.md) |
| Bằng chứng | Đọc studio.js và capture renderer; UI/sandbox Chrome thật chưa xác minh |

## 1. Mục tiêu, phạm vi và hiện trạng

Studio giúp người dùng biết ảnh có đủ vùng cần dựng, cấu trúc có giới hạn gì và tài nguyên nào còn thiếu trước khi giao cho AI. Ảnh gốc là bằng chứng lần chụp; replay là bản tái hiện tĩnh từ dữ liệu thu được, cần đối chiếu riêng.

[studio.js](../../extension/studio.js) đã có tab reference/replay/data, cảnh báo/asset, fit replay, permission và export. [capture.js](../../extension/capture.js) tạo HTML có CSP. Không coi sự tồn tại của iframe hoặc kết quả test mô phỏng là bằng chứng rendered replay an toàn/giống ảnh trong Chrome thật.

Tab **Bản dựng HTML** có thể mở ở chế độ **Ảnh tham chiếu tĩnh** cho Capture v2 đủ điều kiện ảnh dự phòng. Người xem có thể chuyển qua lại với HTML cấu trúc đã đóng băng trong iframe sandbox. [Phạm vi và kiểm thử](../workflow/tasks/STUDIO-REFERENCE-REPLAY.md).

| ID | Yêu cầu | Tiêu chí |
|---|---|---|
| 08-REQ-01 | Ảnh/replay/metadata cùng snapshot | Đổi capture không trộn kết quả đến muộn |
| 08-REQ-02 | Giới hạn visible, readiness và asset được trình bày riêng | Không gộp thành một nhãn “capture hoàn hảo” |
| 08-REQ-03 | Fit/zoom chỉ phục vụ xem | Không đổi layout, resource, crop hoặc hash |
| 08-REQ-04 | Replay inert và offline | Không script, form, navigation hoặc mạng từ trang nguồn |
| 08-REQ-05 | Người dùng quản lý nhúng/xuất/xóa có bảo vệ tham chiếu | Capture gốc không bị sửa/xóa ngầm |

## 2. Hành vi mong muốn và luồng xử lý

### 2.1. Mở và chọn snapshot

Danh sách hiển thị title dạng text, hostname đã lọc, thời điểm, viewport, section size, partial và readiness. Nếu URL hash trỏ ID cụ thể thì mở ID đó; thiếu ID hiển thị lỗi đúng ID, không âm thầm lấy ảnh khác. Không có ID thì lấy lựa chọn Studio còn tồn tại, sau đó mới tới capture gần nhất.

Thời điểm ảnh lấy từ readiness.observations.screenshotAt nếu có; createdAt của record dẫn xuất được ghi riêng. Legacy thiếu screenshotAt chỉ ghi thời điểm record được lưu theo metadata cũ, không gọi đó là thời điểm screenshot đã được chứng minh chính xác.

Mỗi lần đổi lựa chọn tăng generation token UI, hủy load/view cũ và thu hồi object URL. Kết quả load muộn chỉ cập nhật view khi ID/hash/generation vẫn khớp. Chưa có dữ liệu hiển thị hướng dẫn chọn vùng trên tab HTTP(S); lỗi một capture không khóa danh sách còn lại.

### 2.2. Ảnh gốc, replay và dữ liệu

- Mặc định Ảnh gốc; đổi giữa Ảnh gốc/Replay/Dữ liệu giữ capture đang chọn.
- Fit vừa khung dùng transform lớp hiển thị, không đổi kích thước iframe nội bộ. “100%” được ghi rõ là một bitmap pixel trên một CSS pixel của Studio; panel vẫn ghi CSS size của section và measured scale để tránh nhầm.
- Replay giữ width/height gốc; view cuộn được nếu section lớn. Không tự dàn responsive theo panel.
- Partial có nhãn bằng chữ và rect selection/clip riêng. Không có ảnh thì hiển thị trạng thái trống, không lấy screenshot replay thay thế.
- Metadata hiển thị môi trường, readiness, structure warnings và asset completeness. Null là “Chưa có dữ liệu”, không 0 hoặc thông số máy hiện tại.
- Tokens màu/font là thống kê đo được, không được gọi là design system phục hồi. Dữ liệu JSON lớn tải khi mở tab và có lựa chọn copy/export có giới hạn.

### 2.3. Tài nguyên và hành động

Bảng asset có filter theo kind/status, URL an toàn, MIME/bytes/fetchedAt nếu biết, reason và node usage. Giao diện có nhãn/icon kèm text, không chỉ dựa vào màu. Nhúng tạo capture mới và hiển thị quan hệ dẫn xuất; cặp đang review không đổi.

Xuất cố định snapshot tại đầu tác vụ. Chọn baseline tạo tham chiếu trong uiDrafts để retention không dọn nó trước pairing. Xóa hiển thị ID/các tham chiếu; `CAPTURE_IN_USE` được giải thích bằng danh sách cặp/report/group, không có nút xóa lách validation. Xóa dữ liệu local không có nghĩa xóa ZIP đã tải.

## 3. Dữ liệu, API/thông điệp và trách nhiệm module

Capture/Resource/UI draft theo [chương 04](04-data-and-storage.md), message theo [03](03-architecture-and-permissions.md). UI không giữ một bản sao mutable của public snapshot. Blob đọc qua repository cùng extension origin; bảng danh sách không tải toàn bộ ảnh/base64 cùng lúc.

| Module | Trách nhiệm |
|---|---|
| Studio controller | Selection/generation, load/busy/error và draft per-instance |
| Capture repository | Read-only view, v1 adapter và reference checks |
| Resource loader | Digest check, object URL và cleanup |
| Replay builder | Sanitization và embedding đã giới hạn |
| Metadata/asset views | Text/unknown/cảnh báo, origin dialog |
| Export/comparison launcher | Giao đúng snapshot ID/hash sang chương 09–11 |

### Ranh giới renderer

Iframe sandbox không cấp allow-scripts, allow-same-origin, forms, popup, download hoặc top navigation. Làm sạch trước render; sandbox là lớp bổ sung. Không giữ script/event handler/meta refresh/form action/executable URL/iframe/object/embed hoặc link điều hướng của nguồn. HTML/CSS serialization escape đúng ngữ cảnh, kể cả chuỗi `</style>`.

Replay preview và `replay.html` xuất đều tự chứa data URL đã kiểm tra, dùng CSP tối thiểu:

```text
default-src 'none'; script-src 'none'; connect-src 'none';
img-src data: blob:; font-src data:; style-src 'unsafe-inline';
frame-src 'none'; object-src 'none'; form-action 'none'; base-uri 'none'
```

CSS @import/external URL bị loại hoặc thay placeholder; chỉ URL có asset embedded hợp lệ được rewrite data URL. File `assets/` ở gói AI là bản riêng để dùng trong React, không khiến replay phải mở quyền HTTP/file origin. Font/SVG không nhúng được giữ warning, không nạp mạng để làm preview đẹp hơn. Resource đã tải không trở thành document đáng tin.

Snapshot corrupt/hash sai chặn sử dụng chuẩn. Chỉ dữ liệu thiếu có khai báo hoặc legacy đọc được mới được xem/xuất hạn chế; không bỏ qua integrity failure để gọi là diagnostic hợp lệ.

### 3.1. Studio Analysis và Observation

Bổ sung view theo [14–18](14-page-design-analysis.md): regions/findings có tier và evidence, bảng media có source kích thước, timeline/gaps, surface/renderer unknown và recommendation cards. Badge autorun chỉ báo có kết quả, không bật popup/Studio tab tự động. Start/Stop observation và ảnh marker tách khỏi tab Replay; replay tĩnh vẫn inert và không chạy lại script nguồn để minh họa motion.

Router đích: #capture/<id>, #analysis/<id>, #observation/<id>, #motion-review/<id>; #<captureId> cũ đi qua adapter capture. Null/missing ID không tự mở record khác. Ephemeral analysis từ tab có nhãn chưa lưu và có Save rõ; UI không gọi nó report đã nghiệm thu. Chuyển view cleanup object URLs/track state, không tự stop nguồn video.

## 4. Trường hợp lỗi, giới hạn và phục hồi

| Tình huống | Hành vi |
|---|---|
| Capture không tồn tại | Báo đúng ID, tải danh sách; không tráo capture |
| Resource/hash hỏng | Lỗi theo resource, chặn dùng chuẩn và hướng dẫn chụp/nhúng mới |
| Thiếu screenshot/metadata v1 | Empty/unknown, không invent image/environment |
| Replay render lỗi | Giữ reference/metadata; cảnh báo và export dữ liệu hợp lệ |
| Nhúng fail/deny một phần | Giữ nguồn và thể hiện kết quả asset; retry bằng thao tác mới |
| Đổi capture hoặc đóng view | Thu hồi object URL, không để ảnh cũ ghi đè view mới |
| Tab khác xóa capture | Cập nhật view/list khi đọc lại; không báo export xong từ record mất |
| Snapshot đang được review/export | Lease/ref check giữ dữ liệu, xóa trả lỗi rõ |

## 5. Test case, bằng chứng và tiêu chí hoàn thành

Tất cả test mới **chưa chạy**. Bằng chứng gồm screenshot Studio, CSP/network assertions và hash trước/sau.

| ID | Yêu cầu | Kịch bản và kết quả |
|---|---|---|
| 08-TC-01 | 08-REQ-01 | Empty/missing ID/nhiều snapshot, load muộn: không trộn ảnh/metadata |
| 08-TC-02 | 08-REQ-02 | Partial/uncertain/v1/thiếu asset: nhãn và unknown nhìn thấy trước xuất |
| 08-TC-03 | 08-REQ-03 | Fit/100%/resize panel: layout/hash/PNG không đổi |
| 08-TC-04 | 08-REQ-04 | Script/form/link/meta refresh/SVG/CSS URL/@import độc hại: không execute/navigation/network |
| 08-TC-05 | 08-REQ-05 | Nhúng dẫn xuất/xóa có ref/đổi capture khi xuất: đúng ID và nguồn không đổi |
| 08-TC-06 | 08-REQ-01/04 | Resource corrupt, đổi capture liên tục: phát hiện lỗi, cleanup URL/bitmap |
| 08-TC-07 | 08-REQ-02/05 | Keyboard focus, nhãn lỗi và panel nhỏ: thao tác chính dùng được, không che thông tin thiết yếu |

Hoàn thành khi kiểm tra trên extension thật chứng minh inert/offline, selection nhất quán và người dùng nhận biết được giới hạn capture mà không phải đoán từ replay.

## 6. Công việc triển khai cùng phụ thuộc

| ID | Công việc | Phụ thuộc | Trạng thái |
|---|---|---|---|
| 08-WORK-01 | Controller/repository/resource loader theo snapshot | 04 | Chưa bắt đầu |
| 08-WORK-02 | Viewer và metadata/asset/unknown | 05–07 | Chưa bắt đầu |
| 08-WORK-03 | Sanitization/CSP/sandbox và offline checks | 05, 07 | Chưa bắt đầu |
| 08-WORK-04 | Export/pairing/manage dữ liệu | 09–11 | Chưa bắt đầu |
| 08-WORK-05 | Browser UI/security/accessibility evidence | 12 | Chưa bắt đầu |

### Lịch sử thay đổi

| Ngày | Phiên bản | Thay đổi | Ảnh hưởng |
|---|---|---|---|
| 2026-11-26 | 0.1 | Studio kiểm tra và replay inert | 04–07, 09–12 |
| 2026-11-26 | 0.2 | Bổ sung màn hình analysis, observation và motion review cùng route riêng | Nối chương 14–18 và hợp đồng dữ liệu mới |
