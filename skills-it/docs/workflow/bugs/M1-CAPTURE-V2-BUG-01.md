# M1-CAPTURE-V2-BUG-01 — fingerprint của phụ thuộc repository đổi

| Trường | Giá trị |
|---|---|
| Task | [M1-CAPTURE-V2](../tasks/M1-CAPTURE-V2.md) |
| Status | CLOSED, recheck 61/61 |
| Resume | W5 kiểm thay đổi phụ thuộc rồi W7 |

Lượt đầu dừng ở kiểm fingerprint vì repository, DB, source retention và adapter legacy đã thay đổi để nhận Capture v2. Rà lại các phụ thuộc, cập nhật SHA-256 và bổ sung module v2 mới vào tập theo dõi. Hợp đồng và expected của các test cũ giữ nguyên. [Report, gồm lịch sử lần chạy](../../../qa/artifacts/audit-repository-report.json).
