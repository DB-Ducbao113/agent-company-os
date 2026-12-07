# M1-LEGACY-PACK — gói bàn giao cho bản chụp v1

| Trường | Giá trị |
|---|---|
| Nguồn | SDD 07, 08, 09, hợp đồng LegacyCaptureView v1 |
| Phạm vi | Studio đóng gói một projection v1, xác minh resource và PNG, lập manifest đường dẫn SHA-256, xuất ZIP chẩn đoán khi thiếu ảnh. MHTML có tải xuống riêng. |
| Phụ thuộc | Adapter legacy, capture/replay cũ, ZIP writer hiện có |
| Allowlist | `extension/capture-pack.js`, `extension/studio.html`, `extension/studio.js`, QA riêng và tài liệu theo dõi |
| Kiểm tra | ZIP tải xuống từ Chromium, CRC và byte digest, asset trùng, asset bị từ chối, diagnostic thiếu ảnh, corrupt bị chặn, replay offline và MHTML riêng. |
| Resume | W8 với nhánh export v1. Capture v2 được theo dõi riêng. |

Export chọn dữ liệu đã có trong Studio và giữ cùng một snapshot trong tác vụ bất đồng bộ. Projection legacy ghi đúng phần không có số đo readiness, environment và zoom. Capture v2 và kết luận so sánh hình ảnh thuộc các cổng tiếp theo.

Bản export có manifest `exportPath`, file asset đặt theo SHA-256, replay dùng CSP, gói chẩn đoán cho crop thiếu và kênh tải MHTML riêng. [QA tải gói Chromium](../../../qa/artifacts/capture-pack-report.json)
