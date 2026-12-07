# MOTIONSITES-FLOWER-VALLEY-SCOUT

| Mục | Giá trị |
| --- | --- |
| Trạng thái | Khảo sát PASS ở W8, bàn giao W9. Mức khớp của bản dựng Flower Valley chờ nguồn tương tác. |
| Phụ thuộc | SDD 14, 16, 17, 18 và [quy trình dựng theo component](../COMPONENT-REBUILD.md). |
| Phạm vi | Khảo sát độ sẵn sàng dựng một mẫu có chuyển động 3D. Chọn Flower Valley trên MotionSites và kiểm Gladeye làm tham chiếu công khai bổ sung cho cơ chế cảnh. |
| Allowlist | `qa/artifacts/motionsites-3d-scout/` và hồ sơ theo dõi task. |
| Kiểm tra | Playwright kiểm gallery, trình phát, mốc clip và nút Code công khai. Đo các lớp DOM, media và canvas của trang Gladeye ở desktop/mobile nếu tải được. Ghi chênh lệch khi chờ, rê chuột, cuộn và đổi trạng thái. |
| Tiêu chí | Bảng từng component phân biệt điều đã đo, điều nhìn thấy trong clip và trạng thái còn thiếu. Kết luận renderer và mức độ sẵn sàng theo bằng chứng thực. |
| Bằng chứng | [Báo cáo từng component](../../../qa/artifacts/motionsites-3d-scout/report.md), năm khung hình của clip nguồn và ảnh Gladeye ở hai viewport. |
| resumeStage | W9. Mở task dựng khi có phạm vi bản thiết kế riêng hoặc nguồn Flower Valley chạy được để kiểm đúng mẫu. |
