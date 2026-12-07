# GOLDEN-OWL-HOME-REBUILD

| Mục | Giá trị |
| --- | --- |
| Trạng thái | PASS kỹ thuật, W9 chờ duyệt hình ảnh |
| Phụ thuộc | Bản Careers đã được người dùng duyệt. WF-01 và SDD 10, 12, 18 dùng cho bằng chứng và phân biệt mức nghiệm thu. |
| Phạm vi | Trang Home tại `/` và menu dùng chung, gồm panel About có Awards & Recognition, mọi mục xổ desktop và các nhóm con trong ngăn mobile. Liên kết ngoài hai trang đã dựng mở trang nguồn. |
| Allowlist | `careers-rebuild/index.html`, `careers-rebuild/src/`, tài nguyên tĩnh mới trong `careers-rebuild/public/assets/`, bằng chứng trong `qa/artifacts/golden-owl-home/` và hồ sơ theo dõi task. |
| Đầu vào | Ảnh menu About của người dùng và trang nguồn Golden Owl do Playwright quan sát. MCP liệt kê các capture đang có. Danh sách chưa có capture Home. |
| Điều kiện đạt | Home có các khối chính và tương tác đã quan sát. Cả sáu menu chính và nhóm con hoạt động bằng con trỏ, bàn phím hoặc chạm theo bề mặt. Home, menu và Careers qua production build và Playwright trên desktop, tablet, mobile. |
| resumeStage | W9 |

W3–W5. Dựng Home ở `/`, dùng chung header với Careers, thay dropdown ngắn bằng sáu panel và 13 nhóm con. Các lần kiểm phát hiện nhóm mobile cần accordion lồng nhau và độ đậm nội dung khác. Đã sửa theo ảnh Chrome nguồn.

W7–W9. Production build đạt. Playwright kiểm ba cấu hình Home và ba cấu hình Careers trên bản cuối, cùng kích thước panel About, chuyển nhóm, bàn phím, điều hướng local, video và chế độ giảm chuyển động. [Báo cáo cùng ảnh nguồn và bản dựng](../../../qa/artifacts/golden-owl-home/report.md)
