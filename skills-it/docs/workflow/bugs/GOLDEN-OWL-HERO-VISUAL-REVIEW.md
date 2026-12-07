# Bug GOLDEN-OWL-HERO-VISUAL-REVIEW — Hero đạt kiểm bố cục nhưng lệch hình ảnh

| Trường | Giá trị |
|---|---|
| Owner task / owner | QA luồng bàn giao và Studio Rebuild Lens. Chốt task triển khai tại W2. |
| Phát hiện tại | GOLDEN-OWL-CAREERS-REBUILD, W9, phản hồi người dùng ngày 2026-12-02 |
| Trạng thái | OPEN. Crop hero desktop hiện khớp trong ba ca Chrome trực tiếp. Header ở viewport rộng còn sai độ căn giữa. Ảnh mobile còn khác tại phụ đề giao với dải xanh. |
| Mức ảnh hưởng | Chặn duyệt hình ảnh của hero trong bản dựng thử. |
| SDD / REQ / TC | [SDD 10](../../sdd/10-pairing-and-comparison.md), 10-REQ-02/04. [SDD 12](../../sdd/12-qa-and-local-delivery.md), 12-REQ-01. |
| Nguồn lỗi | Capture `d7eaffa6-914b-458d-be2a-0f1a158e9934`, [fingerprint bản dựng](../../../qa/artifacts/golden-owl-careers/build-review/chrome-final/report.json), ảnh người dùng SHA-256 `c52ba18dad2c19298444adbb05658425a993c892e9de680312a9d0ad62e1c6ae` |
| Môi trường | Ảnh người dùng là crop 1901 × 274 px, viewport CSS/DPR/zoom chưa rõ. Ảnh tham chiếu desktop là 1440 × 900, DPR 1. Capture Pack hero là 1102 × 780 CSS px, DPR 1,25, readiness `changed`. |
| Return stage / resumeStage | W2 cho cải tiến luồng QA. W9 cho duyệt lại hero khi có bằng chứng mới. |
| Resume condition | Tạo cặp cùng vùng, viewport, DPR, zoom và trạng thái. Giữ kết quả ở mức tham chiếu nếu preflight trả `reference-only`. |
| Task phụ thuộc bị giữ | Duyệt hình ảnh hero. Kết quả production build và kiểm hành vi Chrome vẫn có giá trị trong phạm vi đã đo. |

## Tái hiện và bằng chứng

1. Mở `/careers` trên bản dựng đã bàn giao. Quan sát hai góc nền hero. Ảnh người dùng cho thấy hai viền capsule mảnh nghiêng trên nền xanh. [Ảnh người dùng](../../../qa/artifacts/golden-owl-careers/build-review/owner-hero-feedback.png) · [Ảnh bản dựng 1440 × 900](../../../qa/artifacts/golden-owl-careers/build-review/chrome-final/1440/hero.png)
2. Đối chiếu ảnh nguồn ở cùng khối. Hero dùng gradient tuyến tính `100.84deg` từ `#132EB8` đến `#0A175C` và hai SVG dải bo tròn có tô màu. Tại 1440 CSS px, SVG trái 313 × 92 px bám góc dưới bên trái và SVG phải 312 × 120 px bám góc trên bên phải. [Ảnh nguồn 1440 × 900](../../../qa/artifacts/golden-owl-careers/reference/1440-hero.png) · [Số đo nguồn](../../../qa/artifacts/golden-owl-careers/measurements.json)
3. Kiểm `get_capture_image` và toàn bộ tám đoạn `get_capture_brief` cùng capture ID. Ảnh khớp SHA-256 của gói. Brief có gradient và ánh xạ `n2` → `legacy-asset-0`, `n4` → `legacy-asset-1`, kèm đường dẫn SVG theo hash. Hai tên `liner-bg2.svg` và `liner-bg.svg` nhận diện được qua URL trong `capture.json`. Byte nhúng khớp hai file cấp cho bản dựng. CSS bản dựng dùng gradient xuyên tâm và hai pseudo-element viền nghiêng. Chênh lệch đã xác minh ở bước triển khai dù dữ liệu nguồn đã có. [Capture Pack](../../../qa/artifacts/golden-owl-careers/rebuild-lens/toolbar-hero.zip) · [CSS bản dựng](../../../careers-rebuild/src/styles.css#L99)

## Kiểm lại bản sửa

Gradient tuyến tính và hai SVG khớp bằng chứng nguồn ở ba viewport. Hash của hai SVG trong build khớp Capture Pack. Tại 390 px, phụ đề nguồn tối đi một phần trong vùng dải xanh. Bản local để chữ trắng đều. Crop ảnh cho thấy khác biệt trực tiếp; Capture Pack cũ vẫn có readiness `changed`. [Ảnh trước và sau](../../../qa/artifacts/golden-owl-careers/build-review/continuation/hero-comparison.png) · [Chi tiết 390 px](../../../qa/artifacts/golden-owl-careers/build-review/continuation/mobile-hero-detail.png)

Ở 1920 px, logo và nút Contact us của bản local lệch ra ngoài khoảng 240 CSS px mỗi bên so với nguồn. Tại 1510 CSS px và DPR 1,25, lệch khoảng 35 CSS px. Ba crop hero desktop trùng byte với nguồn trong các ca xác minh. [Báo cáo desktop và ảnh](../../../qa/artifacts/golden-owl-careers/build-review/continuation/desktop-review.md)

## Cải tiến đề xuất cho Rebuild Lens

- Trong brief bàn giao, đặt ngay cạnh ảnh một danh sách các lớp ảnh hưởng diện mạo. Với mỗi SVG nền, ghi vai trò trong khối, cạnh neo, rect, resource ID, tên gốc nếu có và trạng thái nhúng. Gắn giá trị gradient với đúng node. Làm rõ khi tài nguyên bị thiếu hoặc bị thay thế có chủ đích.
- Trong Studio, giữ kiểm hình học và duyệt hình ảnh thành hai kết quả độc lập. Dùng ảnh cạnh nhau hoặc overlay theo đúng cặp và ghi nhận xét theo vùng, kể cả khi cặp chỉ đủ điều kiện tham chiếu. Hiển thị lý do preflight ở trường hợp đó và để điểm pixel trống. Giữ quyết định duyệt gắn với bản dựng và cặp ảnh đã xem.
- Thêm ca hồi quy cho bàn giao và review. Hai bản có cùng rect và chữ, một bản đổi gradient và thay hai SVG bằng viền CSS. Brief phải hiển thị đủ tài nguyên nguồn và quan hệ với hero. Kiểm hình học có thể đạt. Kết quả duyệt hình ảnh của cặp khác mẫu vẫn chờ đánh giá hoặc cần sửa theo nhận xét đã lưu. Chạy thêm ca khác DPR hoặc readiness `changed` để kiểm chế độ tham chiếu.
