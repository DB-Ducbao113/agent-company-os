# Xưởng F1 · Độ chi tiết FP-04 RB từ file gốc

| Mục | Giá trị |
| --- | --- |
| Phạm vi | Quét nguồn công khai của tác giả và file Blender đã lưu, xuất thêm hình học thật cho cảnh nguyên xe và góc cận trong Xưởng F1 localhost. |
| Phụ thuộc | Skill Rebuild Lens 3D, archive FP-04 RB của Peter Kiss, Blender và pipeline xuất của Podium, Xưởng F1 cổng 4192. |
| Allowlist | `animejs-fp04rb-local/f1`, hướng dẫn chạy cục bộ, hồ sơ workflow và ảnh kiểm tra. File 3D phát sinh ở thư mục sinh tự động của bản local. |
| Điều kiện đạt | Đếm hình học từ đúng GLB trình duyệt tải, kiểm vật liệu và tỷ lệ ở cùng góc, kiểm các góc cận và vận hành cảnh tách, desktop và mobile. |
| Kiểm tra | SHA-256 Blender, inventory GLB, build và Chrome Playwright với console, network, ảnh trước/sau và thao tác qua các cảnh. |
| Kết quả | GLB 25.218.288 byte, 2.069.895 tam giác. Chrome Playwright qua góc cận, kéo xoay, tách/lắp, sáu chương, material toggle và hai mô hình nghiên cứu. [Ảnh và số đo](../../qa/artifacts/fp04rb-source-detail/report.md). |
| resumeStage | W9. PASS kỹ thuật trên localhost. |

W6 sửa hai vấn đề xuất model. Hệ tọa độ Blender cần xoay 180° và căn theo tỷ lệ, mặt đất và tâm của bản Engineering. Sau đó kiểm riêng vật liệu thủ tục bị trắng và UV livery bị lệch khi thay texture. Trình xem giữ texture livery theo UV nguồn, gắn vật liệu Engineering cho các linh kiện và chiếu vân carbon trên bề mặt.
