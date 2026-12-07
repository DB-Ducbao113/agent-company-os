# REFERENCE-REPLAY-FALLBACK — Ảnh tĩnh dự phòng cho vùng renderer

| Mục | Giá trị |
|---|---|
| Trạng thái | PASS kỹ thuật · W9 theo dõi replay cấu trúc |
| Phụ thuộc | [DIFFICULT-WEB-REFERENCES](DIFFICULT-WEB-REFERENCES.md), Capture v2 và Capture Pack |
| Nguồn | [SDD 09](../../sdd/09-ai-handoff.md), [SDD 17](../../sdd/17-3d-and-renderer-analysis.md) |
| Phạm vi | Xuất ZIP snapshot độc lập, kiểm renderer và tài liệu bàn giao |

Với Capture v2 chọn trực tiếp canvas có ảnh nhúng một màu hoặc thiếu ảnh nhúng, hoặc chọn trực tiếp `model-viewer`, dùng PNG đã kiểm hash khi vùng ảnh đủ và trung tâm có chi tiết. `replay.html` hiển thị ảnh có nhãn tĩnh. `replay-structure.html` giữ HTML tĩnh đã qua sanitizer. Mở cả hai offline. Canvas có hình nhúng khác màu, vùng ảnh một phần, gói chẩn đoán và snapshot cũ phải đi qua luồng thường. Gói độc lập đủ điều kiện nhưng thiếu ngân sách dùng replay cấu trúc. Kiểm Canvas 2D, canvas trống, vùng một phần, Shadow DOM, CRC/hash, 0 HTTP(S), các nguồn 3D công khai và gói cài Chromium sạch.

## W4–W8 — Kết quả

- Đóng gói lại 25 ca replay một màu từ bộ QA trước bằng exporter thật trong profile Chromium riêng. Giữ `contentHash` công khai và byte PNG gốc. Cả 25 gói có replay ảnh tĩnh được đánh dấu và replay cấu trúc đọc được. Sáu ca đối chứng dùng replay cấu trúc, gồm Canvas 2D, WebGPU đã có hình, ảnh nguồn ít chi tiết, ảnh một phần, gói chẩn đoán và đường xuất snapshot cho gói nhóm. Hai loại HTML đều mở offline với 0 yêu cầu HTTP(S). [Báo cáo 31 ca](../../../qa/artifacts/reference-replay-fallback/archived/report.json).
- Chụp mới 16 ca trên 7 URL ở desktop/mobile và mốc sau thao tác. Có 12 replay dùng PNG đã xác minh và 4 replay giữ hình canvas, gồm Chart.js và WebGPU Galaxy ở hai viewport. 16/16 ZIP qua hash và mở offline. [Ma trận](../../../qa/artifacts/reference-replay-fallback/live-final/report.json) · [Kiểm offline](../../../qa/artifacts/reference-replay-fallback/live-final/offline.json) · [Kiểm nội dung](../../../qa/artifacts/reference-replay-fallback/live-final/renderer-audit.json).
- Capture Pack 15/15, Group Pack 4/4 và các biên byte/entry đạt trên mã cuối. Lượt trước khi chốt mã gặp `INTERNAL_ERROR` ở MHTML, lần chạy lại và lượt trên nguồn cuối đạt. [Capture Pack](../../../qa/artifacts/reference-replay-fallback/final-regressions/capture-pack-report.json) · [Group Pack](../../../qa/artifacts/reference-replay-fallback/final-regressions/group-pack-report.json).
- Gói local khớp mã workspace, giữ quyền cài mặc định và qua profile Chromium sạch. [Gói local 0.1.0](../../../qa/artifacts/reference-replay-fallback/rebuild-lens-local-0.1.0.zip) · [Biên nhận](../../../qa/artifacts/reference-replay-fallback/local-install-check.json) · [Ví dụ mobile](../../../qa/artifacts/reference-replay-fallback/three-glass-mobile-preview.png).

Ảnh dự phòng thể hiện đúng khung đã chụp. Gói lưu cấu trúc CSS/DOM để dựng lại. Mesh, shader, camera và logic tương tác cần bằng chứng riêng.
