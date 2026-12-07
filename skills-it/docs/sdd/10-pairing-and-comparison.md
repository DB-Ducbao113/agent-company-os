# SDD 10 — Ghép bản gốc với bản dựng và so ảnh

| Thuộc tính | Giá trị |
|---|---|
| Phiên bản | 0.2 |
| Trạng thái tài liệu | Bản thảo chi tiết |
| Trạng thái triển khai | Studio có chọn, kiểm điều kiện, lưu và mở cặp, overlay, diff và hủy tính ảnh |
| Cập nhật | 2026-11-26, Asia/Bangkok |
| Mốc | M2 |
| Phụ thuộc | [04](04-data-and-storage.md), [06](06-screenshot-and-consistency.md), [08](08-replay-and-studio.md), [09](09-ai-handoff.md) |
| Bằng chứng | [M2-STATIC-PAIR](../workflow/tasks/M2-STATIC-PAIR.md) |

## 1. Mục tiêu, phạm vi và hiện trạng

Ghép đúng một capture gốc với một capture bản dựng, xác minh điều kiện rồi cho xem sai khác có thể tái lập. Giữ native pixels và phần kích thước dư; chỉ số không là phần trăm giống nhau hay nghiệm thu tự động.

Studio lưu cặp bất biến và kiểm đúng CaptureRef trước khi tính ảnh. Cặp chỉ tham khảo vẫn xem hai ảnh cạnh nhau. Cặp lỗi dữ liệu hiển thị chẩn đoán tại bước kiểm, và Studio chỉ lưu khi hai tham chiếu và ảnh hợp lệ.

| ID | Yêu cầu | Liên quan |
|---|---|---|
| 10-REQ-01 | Người dùng chọn rõ vai trò và tham chiếu bất biến | CMP-01/06 |
| 10-REQ-02 | Preflight phân loại cùng mọi lý do | CMP-02/03/05 |
| 10-REQ-03 | Native pixel, căn top-left và giữ union | CMP-04 |
| 10-REQ-04 | Metric có công thức/version, không tự nghiệm thu | D-08, REB-05 |
| 10-REQ-05 | Hủy/lỗi/giới hạn không tạo bằng chứng hoàn tất giả | PROD-07 |

## 2. Hành vi mong muốn và luồng xử lý

### 2.1. Chọn và lưu pair

1. Studio hiển thị reference/candidate với thumbnail, URL đã lọc, ID, thời điểm, viewport, partial/readiness; ưu tiên gợi ý candidate localhost nhưng không tự ghép.
2. Người dùng chọn hai ID khác nhau và xác nhận cùng section/trạng thái. URL/title/selector giống nhau không thay xác nhận. Chương 02 quy định capture candidate tại loopback.
3. Đọc/validate public Capture và screenshot resources; kiểm hash, kích thước decode và metadata, thu tất cả lý do preflight.
4. Studio dùng repository IndexedDB của extension để lưu pair/recipe/phân loại bất biến theo chương 04. Đổi vai trò/candidate/recipe tạo Comparison mới.
5. Studio tính analysis từ pair bất biến; kết quả là dẫn xuất có thể tính lại, không sửa Comparison. Hủy hoặc đóng view bỏ analysis chưa hoàn tất, không xóa pair đã lưu.

### 2.2. Điều kiện

`invalid` ưu tiên hơn `reference-only`; giữ mọi reasons, không chỉ lỗi đầu. `comparable` chỉ khi không còn lý do giới hạn.

| Kiểm tra | Quy tắc | Khi không đạt |
|---|---|---|
| Integrity | Schema đọc được, ref/hash và resource PNG đúng, geometry hữu hạn/dương | invalid |
| Phạm vi | Hai ảnh full, không partial; không structural limitation thiết yếu ảnh hưởng phạm vi nghiệm thu | reference-only |
| Viewport | Cùng CSS width và height | reference-only |
| Tỷ lệ | DPR, zoomFactor, scaleX/scaleY tương ứng bằng nhau, dung sai số học tối đa 1e-6 | reference-only |
| Runtime | Cùng browserFamily/browserMajor/osFamily/rendererSessionId được extension ghi | reference-only |
| Preferences | Cùng colorScheme/reducedMotion/locale | reference-only |
| Readiness | Cả hai stable theo chương 06 | reference-only |
| Trạng thái | stateConfirmed và không có bằng chứng mâu thuẫn về UI/scroll nội bộ/sticky | reference-only |
| Budget | Canvas union không quá 8.000.000 native pixel, mỗi cạnh tối đa 8.192 pixel | reference-only, image-budget |

Không yêu cầu width/height của section, vị trí x/y hoặc scroll tuyệt đối của hai trang giống nhau: khác kích thước có thể là lỗi cần thấy. Scroll nội bộ/sticky/overlay phải cùng trạng thái tương ứng. Unknown environment không lấy từ capture khác hoặc máy đang xem để điền. Full browser/OS patch không bắt buộc nếu trusted session đã chứng minh cùng runtime; session khác vẫn chỉ tham khảo trong bản đầu.

Reasons chuẩn: `capture-missing`, `schema-unsupported`, `hash-mismatch`, `screenshot-missing`, `image-decode-failed`, `geometry-invalid`, `partial-capture`, `metadata-unknown`, `viewport-mismatch`, `dpr-mismatch`, `zoom-mismatch`, `scale-mismatch`, `runtime-mismatch`, `preferences-mismatch`, `readiness-not-stable`, `state-unconfirmed`, `content-limited`, `image-budget`, `candidate-not-loopback`. Các reason integrity đầu tiên là invalid. Các mismatch/limitation là reference-only. Chọn cùng ID bị chặn. Dữ liệu chuẩn vẫn dùng ảnh trùng byte để kiểm thuật toán.

Không có nút “bỏ qua để thành comparable”. Cặp tham khảo được xem cạnh nhau và ghi text observations, nhưng không chạy metric hoặc xuất overlay/diff như bằng chứng cùng điều kiện.

## 3. Dữ liệu, API/thông điệp và trách nhiệm module

Comparison/CaptureRef/recipe theo [chương 04](04-data-and-storage.md). Preflight là hàm thuần; resource reader kiểm byte; pixel engine và viewer ở Studio. Pair lưu không có nghĩa analysis đã tính xong. Analysis chỉ được công bố sau khi hoàn tất, gắn pair contentHash và `algorithmVersion:'pixel-rgb-v1'`.

Mở lại/tính lại/xuất phải kiểm lại resource integrity và dùng đúng recipe/version đã lưu. Version không còn hỗ trợ trả `ALGORITHM_UNSUPPORTED`, không tự chuyển sang thuật toán mới. Classification bất biến là kết quả preflight lúc tạo; nếu resource hiện thiếu/hỏng thì current view không có analysis và không được ACCEPT, dù record cũ ghi comparable.

### 3.1. Thuật toán pixel-rgb-v1

1. Decode PNG native, lấy RGB/alpha trong không gian sRGB của engine kiểm thử. Không resize/resample hoặc tìm phép dịch ảnh làm khớp nội dung.
2. Composite mỗi kênh lên trắng: `round(alpha*channel+(1-alpha)*255)`, alpha 0…1.
3. Căn mỗi ảnh ở (0,0), canvas `W=max(w1,w2)`, `H=max(h1,h2)`.
4. Union mask chỉ gồm pixel thuộc ít nhất một ảnh. Góc canvas không thuộc ảnh nào không vào mẫu số.
5. Ở phần giao, pixel changed nếu **bất kỳ** kênh RGB có abs delta **lớn hơn 16**. Delta bằng 16 không tăng changed count nhưng vẫn vào MAE.
6. Pixel chỉ thuộc một ảnh luôn changed, kể cả trắng; đóng góp MAE là 255 cho mỗi kênh.

```text
unionPixelCount = w1*h1 + w2*h2 - min(w1,w2)*min(h1,h2)
changedPixelRatio = changedPixelCount / unionPixelCount
meanAbsoluteError = sumAbsoluteRGBDelta / (unionPixelCount * 3)
```

Ratio 0…1 và MAE 0…255 là mô tả sai khác pixel, không được đổi tên thành độ giống. Ví dụ hai ảnh trắng 100×50 và 50×100: canvas 100×100, union 7.500, changed 5.000, ratio 2/3, MAE 170; góc trống 50×50 không vào metric.

### 3.2. Ảnh và hiển thị

- `diff.png`: đen ở phần giao chưa vượt ngưỡng, đỏ #FF334D ở phần giao changed, vàng #FFB020 ở phần chỉ có một ảnh, transparent ở vùng không ảnh nào chứa. README có chú giải, không gán màu đỏ tự động thành lỗi CSS.
- `overlay.png`: phần giao average 50/50 sau composite, phần chỉ thuộc một ảnh giữ nguyên 100%; vùng không có ảnh transparent. Slider UI có thể đổi opacity để xem nhưng file evidence mặc định luôn 50/50.
- Side-by-side/overlay/diff xem toàn union, cuộn được tới phần dư. Fit/zoom là transform hiển thị, không đổi input, coordinateSpace hoặc metric.
- Analysis gồm width/height, unionPixelCount, changedPixelCount, changedPixelRatio, meanAbsoluteError và algorithmVersion. Export wrapper theo chương 04; comparable nhưng tính lỗi thì analysis chưa có, không dùng analysis của pair khác.

Xử lý theo block hàng để UI có tiến độ/hủy; dự báo tối đa 256 MiB bộ nhớ tạm cho buffers/decoded images/output. Nếu cấp phát thực tế fail thì dừng rõ. Không downsample để vượt budget. Giới hạn canvas/memory là chính sách đích cần benchmark, không là cam kết mọi máy có đủ RAM.

### 3.3. Ranh giới so ảnh và motion

Static Comparison vẫn yêu cầu readiness stable và cùng điều kiện. [Chương 18](18-recommendations-and-motion-qa.md) dùng MotionAssessment riêng cho session/checkpoint; engine pixel có thể dùng lại như chẩn đoán tại mốc khi conditions đủ, nhưng không gán static comparable bằng cách sửa readiness hoặc lấy hai frame ngẫu nhiên. Ratio/MAE tại mốc không là điểm temporal accuracy; sampling gap/iteration/direction/phase/geometry timing phải giữ nguyên. Assessment và review static có nhãn/acceptance khác nhau.

## 4. Trường hợp lỗi, giới hạn và phục hồi

| Tình huống | Hành vi |
|---|---|
| Ref/hash/ảnh sai | invalid, không tự chọn ảnh gần nhất hoặc viết lại hash |
| V1/partial/readiness/metadata thiếu | reference-only; giữ dữ liệu xem, hướng dẫn capture lại |
| Section khác chiều dài/rộng | Giữ pair khi điều kiện khác đủ; phần dư nằm trong union |
| Quá budget | reference-only/image-budget hoặc lỗi analysis đã kiểm; chọn section nhỏ hơn, không resize evidence |
| Hủy/đóng Studio/cấp phát lỗi | Release bitmap/buffer/object URL, giữ pair/input bất biến; chưa có analysis hoàn tất |
| Lỗi lưu Comparison | Không hiển thị đã lưu; draft giữ ở UI nếu có thể |
| Xóa input đang dùng | Repository từ chối theo ref/lease, không tạo pair mồ côi |

## 5. Test case, bằng chứng và tiêu chí hoàn thành

Năm nhóm kiểm Chromium và golden pixels đã chạy. Kết quả và các giới hạn còn lại nằm trong [task M2](../workflow/tasks/M2-STATIC-PAIR.md).

| ID | Yêu cầu | Kịch bản và kết quả |
|---|---|---|
| 10-TC-01 | 10-REQ-03/04 | Hai ảnh bằng byte: ratio/MAE 0; delta một kênh 16/17 đúng threshold và MAE |
| 10-TC-02 | 10-REQ-03 | Alpha và ảnh composite trắng: kết quả đúng rounding; không so raw RGB invisible |
| 10-TC-03 | 10-REQ-03 | White 100×50/50×100: union 7.500, changed 5.000, MAE 170 |
| 10-TC-04 | 10-REQ-03 | Sai vị trí/font/crop/width/height: không auto-align hoặc cắt phần dư |
| 10-TC-05 | 10-REQ-02 | Mismatch viewport/DPR/zoom/scale/runtime/preferences: đủ reasons, reference-only |
| 10-TC-06 | 10-REQ-02 | Partial/uncertain/changed/v1 và state chưa xác nhận: không comparable |
| 10-TC-07 | 10-REQ-01/02 | Scroll tuyệt đối khác nhưng UI tương đương; worker restart không đổi session: không loại sai |
| 10-TC-08 | 10-REQ-02 | Hash/ảnh/schema hỏng, cùng ID: invalid hoặc chặn thao tác đúng |
| 10-TC-09 | 10-REQ-04 | Fit/zoom/slider: metric/hash không đổi; file overlay luôn default recipe |
| 10-TC-10 | 10-REQ-05 | Budget biên/hủy/lỗi lưu/đóng view: không analysis hoàn tất giả; không sửa input |
| 10-TC-11 | 10-REQ-01/04 | Mở pair có recipe không hỗ trợ hoặc resource hỏng sau lưu: không dùng version mới/analysis cũ và chặn ACCEPT |

Hoàn thành khi golden math/preflight đạt, extension thật tạo/đọc pair đúng, người dùng thấy phần dư và mọi giới hạn; nghiệm thu bản dựng vẫn theo chương 11.

## 6. Công việc triển khai cùng phụ thuộc

| ID | Công việc | Phụ thuộc | Trạng thái |
|---|---|---|---|
| 10-WORK-01 | Validator/preflight/reasons và pair repository | 04, 06 | Đã kiểm trên Chromium |
| 10-WORK-02 | Pixel engine/union/alpha/golden vectors | 10-WORK-01 | Đã kiểm golden và Chromium |
| 10-WORK-03 | Pair picker/viewer/fit/progress/cancel | 08 | Đã kiểm desktop/mobile Chromium |
| 10-WORK-04 | Export analysis và browser/evidence QA | 11–12 | QA cặp đã chạy, export theo repair pack |

### Lịch sử thay đổi

| Ngày | Phiên bản | Thay đổi | Ảnh hưởng |
|---|---|---|---|
| 2026-11-26 | 0.1 | Preflight và pixel-rgb-v1 native union | 04, 08, 11–13 |
| 2026-11-26 | 0.2 | Tách Comparison tĩnh khỏi chẩn đoán pixel tại checkpoint motion | Nối MotionAssessment chương 18 |
