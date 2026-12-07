# Database, phân phối hệ thống và bảo vệ web

| Mục | Giá trị |
| --- | --- |
| Phạm vi | Mở rộng skill backend về database và hệ thống phân phối. Mở rộng skill security về phân phối tài sản riêng và các lớp phòng thủ của web. |
| Phụ thuộc | Skill Creator, hai skill hiện có, SDD 07 về tài nguyên, tài liệu PostgreSQL, OWASP ASVS và tài liệu origin/CDN chính thức. |
| Allowlist | Tài liệu backend/security trong repo, bản cài Codex, fixture cục bộ và hồ sơ workflow. |
| Điều kiện đạt | Có quyết định chọn store, truy vấn, quyền, backup/restore, replication và failover. Có kiến trúc edge–app–data và quy trình phòng thủ, từ bảo vệ file gốc đến kiểm web theo lớp. |
| Kiểm tra | Mô phỏng phân quyền dữ liệu và kế hoạch truy vấn trên PostgreSQL nhúng. Kiểm access/cache và media range bằng fixture HTTP. Validate đường dẫn và bản cài. |
| Kết quả | Bổ sung bốn hướng dẫn database, phân phối, bảo vệ tài sản và phòng thủ web. Bảy tệp khớp SHA-256 giữa repo và hai skill đã cài. |
| resumeStage | W9. PASS kỹ thuật cho tài liệu và fixture cục bộ. |

- PostgreSQL 19.0 nhúng qua PGlite dùng chỉ mục cho truy vấn cursor trên 36.000 dòng. RLS cách ly tenant khi đọc và ghi với role không sở hữu bảng, session context sạch sau transaction, và snapshot mở lại vẫn giữ dữ liệu cùng policy.
- Fixture load balancer qua HTTP loopback chia request cho hai instance ready, loại instance unready, trả 503 khi cả hai unready và phục hồi routing khi một instance ready lại.
- Fixture phát asset qua HTTP kiểm preview công khai, origin bị từ chối với khách, grant hợp lệ đúng method/object, no-store, người dùng khác sau warm cache, Range 206, HEAD, ETag 304, thu hồi và thời điểm hết hạn.
- Ca kiểm trên fixture xác minh semantics và đường lỗi. Kiến trúc mạng, PITR, failover database thật, TLS và cấu hình CDN/WAF production cần xác minh theo môi trường triển khai của từng web.
