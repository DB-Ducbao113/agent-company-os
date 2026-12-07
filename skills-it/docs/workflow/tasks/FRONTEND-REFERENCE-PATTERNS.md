# Rút cách triển khai từ sáu nguồn frontend

| Mục | Giá trị |
| --- | --- |
| Phạm vi | Phân tích mẫu cụ thể trong MotionSites, MotionSites Studio, 60fps, CTA.gallery, Footer.design và Fontshare. Chuyển thành hướng dẫn triển khai và tiêu chí kiểm trong skill frontend. |
| Phụ thuộc | Thư viện sáu nguồn đã cài, Chrome Playwright, SDD 07 về font và SDD 18 về bằng chứng motion. |
| Allowlist | Tài liệu và bản cài Rebuild Lens Frontend, hồ sơ workflow, kiểm công khai và fixture cục bộ. |
| Điều kiện đạt | Mỗi nguồn có bằng chứng quan sát được, nguyên tắc triển khai và cách kiểm. Kết luận về clip, gallery và preview giữ đúng phạm vi dữ liệu. |
| Kết quả | Có ba hướng dẫn triển khai và 5 tệp skill khớp SHA-256 giữa repo và bản Codex đã cài. |
| resumeStage | W9. PASS cho tài liệu skill, ca quan sát công khai và fixture đã chọn. |

## Ca kiểm

- **MotionSites.** Gallery 3D có 15 thẻ video trong lượt đo. Thẻ thử 339 × 254 CSS px chạy video muted/loop cả trước và sau hover. Kết luận trên gallery và media công khai.
- **MotionSites Studio.** Nút 3D chuyển sang `aria-pressed="true"` và danh sách sau thao tác có 15 URL mẫu. Ghi nhận video có/không autoplay cùng poster. Mở một route mẫu trong phiên khách dẫn lại trang đầu. Chưa xác minh màn hình tùy chỉnh có tài khoản.
- **60fps.** Seek clip Binge 9,07 giây và đọc ảnh mốc 0,91 / 3,17 / 5,35 / 7,25 giây. Ghi hành vi nhìn thấy trong clip. Ngưỡng commit và cơ chế animation của app chưa xác minh.
- **CTA.gallery.** Mở mẫu Bannerbear và theo link homepage. Đo đích CTA, vị trí, kích thước và lời giải tỏa băn khoăn ở 1440 × 900 và 390 × 844. Chỉ đọc đích link, không tạo đăng ký.
- **Footer.design.** Kiểm footer của TerraFirma ở bốn mốc gần cuối trang, gồm cuộn lùi, với cùng hai viewport. Đo vị trí footer, nhóm link, canvas nền và kích thước link ở mốc cuối.
- **Fontshare.** CDP xác nhận Latin render bằng webfont, còn câu và chuỗi dấu tiếng Việt thử dùng thêm font hệ thống ở Telma, Boska và Clash Display 400. Đã dùng đúng WOFF2 gốc cho lượt này.
- **Fixture nguyên bản.** Chrome kiểm hai độ rộng 390 và 1440 px. Đạt ca swipe đổi hướng, thả sớm, hủy, xác nhận hai phía, nút bàn phím, cùng đích CTA, hit test link footer và reduced motion. Fixture không dùng asset của các gallery.
