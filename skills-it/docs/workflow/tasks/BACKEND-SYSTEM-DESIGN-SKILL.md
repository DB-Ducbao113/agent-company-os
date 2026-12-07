# Skill thiết kế hệ thống backend

| Mục | Giá trị |
| --- | --- |
| Phạm vi | Tạo skill riêng cho thiết kế và review backend, API, dữ liệu, luồng bất đồng bộ, quyền và vận hành. |
| Phụ thuộc | Skill Creator, nguồn kỹ thuật chính thức, Python/SQLite để kiểm các invariant của ca mẫu. |
| Allowlist | `skills/backend-system-design/`, bản cài Codex, fixture cục bộ và hồ sơ workflow. |
| Điều kiện đạt | Skill bắt đầu từ nghiệp vụ và invariant. Có cách chọn ranh giới, định nghĩa API, kiểm retry/concurrency và bàn giao vận hành. Có ca mẫu render video với giả định và phạm vi kiểm rõ ràng. |
| Kiểm tra | Validator, link và SHA-256 bản cài. Fixture kiểm idempotency, transaction, lease, hủy và quyền đọc trong ca mẫu. |
| Kết quả | Đã cài `backend-system-design`. Năm tệp khớp SHA-256 giữa repo và Codex. Hai bản qua validator và kiểm liên kết. |
| resumeStage | W9. PASS kỹ thuật cho skill và fixture cục bộ. |

## Kiểm ca mẫu

Fixture Python dùng các kết nối SQLite 3.50.4 riêng và kiểm bảy nhóm invariant. Tám luồng gửi cùng key/payload tạo một job và một outbox event. Payload khác cùng key trả xung đột. Hai owner có scope riêng. Lỗi giữa ghi job và outbox rollback cả hai. Consumer chỉ ghi một effect khi nhận cùng event bốn lần. Hai lần claim hợp lệ có epoch khác nhau, worker hết lease bị từ chối. Job đã hủy không gắn lại artifact.

Lượt kiểm chỉ dùng DB cục bộ. Queue, storage và tiến trình render production nằm ngoài phạm vi thiết kế mẫu.

[Skill và quy trình](../../skills/backend-system-design/SKILL.md) · [Ca render video](../../skills/backend-system-design/references/video-render-example.md)
