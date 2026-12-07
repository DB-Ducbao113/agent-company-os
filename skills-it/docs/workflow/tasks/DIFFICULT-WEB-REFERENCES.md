# DIFFICULT-WEB-REFERENCES — Tham chiếu nhiều trạng thái cho giao diện khó

| Mục | Giá trị |
|---|---|
| Trạng thái | PASS bộ tham chiếu kỹ thuật · W9 theo dõi replay renderer |
| Phụ thuộc | [PUBLIC-WEB-PRACTICE](PUBLIC-WEB-PRACTICE.md), [PICKER-RECOVERY](PICKER-RECOVERY.md) |
| Nguồn | [SDD 06](../../sdd/06-screenshot-and-consistency.md), [SDD 10](../../sdd/10-pairing-and-comparison.md), [SDD 17](../../sdd/17-3d-and-renderer-analysis.md) |
| Phạm vi | Danh mục demo mới, runner QA, kiểm replay, bộ tham chiếu và nhật ký |

Chạy demo HTTPS mới thuộc WebGL, bản đồ, biểu đồ, sơ đồ, bảng dữ liệu và video. Kiểm 1440 × 900 và 390 × 844 bằng capture thật. Thử thao tác trên các demo có dấu hiệu thay đổi đo được trước và sau. Giữ dữ liệu lần thử đầu khi phải điều chỉnh URL hoặc khối đích. Xác minh ZIP offline, hash ảnh và đo replay trên mẫu renderer có ảnh đầy đủ. Lập danh mục các ảnh đủ vùng cùng các cặp trạng thái có bằng chứng. Không gắn trạng thái đã duyệt người dùng cho dữ liệu kiểm tự động.

## W4–W8 — Kết quả

| Đợt | Phạm vi | Kịch bản có kết quả | ZIP kiểm offline |
|---|---|---:|---:|
| [1](../../../qa/artifacts/difficult-web-references/round-1/report.json) | 47 URL mới, hai viewport và thao tác | 102 | 58 |
| [2](../../../qa/artifacts/difficult-web-references/round-2/report.json) | MapLibre/React Flow độc lập, WebGPU, model-viewer, Babylon, lịch và Bokeh | 53 | 46 |
| [1920 px](../../../qa/artifacts/difficult-web-references/wide-1920/report.json) | WebGL, bản đồ và sơ đồ | 5 | 5 |
| [Toolbar](../../../qa/artifacts/difficult-web-references/native-dpr2/report.json) | Chrome và Edge, gói cài hiện có với quyền toolbar | 6 | 6 |

Tổng 62 URL chưa có ở đợt 71 URL trước, 181 lượt có kết quả kể cả 15 lần thử lại tự động. 115 ZIP đạt kiểm hash và mở offline. Cả sáu ca toolbar chạy ở môi trường DPR 2. PNG xuất ra rộng 1440 hoặc 390 px theo ca. Đợt 1920 × 1080 xác minh kích thước PNG thật. [Tổng hợp](../../../qa/artifacts/difficult-web-references/summary.json).

- [Bộ tham chiếu](../../../qa/artifacts/difficult-web-references/reference-bank/index.md) có **87 PNG trọn vùng**, **32 cặp desktop/mobile** và **11 cặp trạng thái** có kiểm trước/sau. Bốn ảnh trong bộ có kích thước 1920 × 1080. Mỗi mục có URL, PNG, ZIP và readiness. Có 23 ảnh `stable`, 53 `uncertain` và 11 `changed`. Các cặp trạng thái ghi lại tác động nhìn thấy qua capture mặc định và capture sau thao tác ở cùng URL, viewport và selector.
- Ba ví dụ đã xem trực quan là [kính sau khi kéo](../../../qa/artifacts/difficult-web-references/reference-bank/images/round-1-three-glass-state.png), [quả địa cầu sau thao tác](../../../qa/artifacts/difficult-web-references/reference-bank/images/round-2-maplibre-extrusion-state.png) và [nút sơ đồ sau khi kéo](../../../qa/artifacts/difficult-web-references/reference-bank/images/round-2-reactflow-custom-edges-state.png). Đã xác minh thêm đổi kỳ lịch, tắt địa hình, kéo đám mây điểm và xoay camera model-viewer.
- Kiểm 101 ảnh trọn vùng ngoài mẫu toolbar. Có 25 replay chỉ còn một màu dù PNG nguồn có nội dung. Lượt rà trực quan thấy Fluid Particles desktop có thanh điều khiển nhưng phần vẽ đen. Bổ sung kiểm biến thiên màu ở nửa giữa theo hai trục đối với nhóm renderer. 12 ảnh bị loại vì vùng vẽ hoặc toàn ảnh thiếu biến thiên. Fluid Particles mobile có nội dung và được giữ. [Kiểm renderer](../../../qa/artifacts/difficult-web-references/renderer-audit.json).

## W6 — Phục hồi bộ chạy và kiểm lại

Đợt 1 dừng ở bước ghi chẩn đoán khi vùng Bokeh biến mất. Dữ liệu shard giữ được 102/106 kịch bản. Bốn ca Bokeh còn lại được chạy ở đợt 2 với selector đã xác minh. Bộ chạy giờ giữ lỗi gốc nếu phép đo phụ cũng timeout. Fixture giả lập cả hai lỗi xác nhận dòng kết quả và dọn trang. Lượt mở offline đầu của CSS 3D Sprites mobile timeout, qua khi chạy riêng. [Bằng chứng lần đầu](../../../qa/artifacts/difficult-web-references/round-1/offline-first.json).

Lượt toolbar đầu chụp được ba ca Chrome rồi dừng khi gọi kiểm offline trong ngữ cảnh Playwright đang mở. Lượt cuối kiểm offline sau khi đóng ngữ cảnh nguồn và hoàn tất cả Chrome lẫn Edge.

## W9

Replay một màu ở nhóm renderer là điểm cần tiếp tục xử lý. Các ảnh PNG và ZIP gốc trong bộ được kiểm hash để dùng làm mốc cho thay đổi sau.
