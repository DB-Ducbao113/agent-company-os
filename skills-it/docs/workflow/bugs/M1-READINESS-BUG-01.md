# M1-READINESS-BUG-01 — fixture ổn định dùng chung trang cao của ca cuộn

| Trường | Giá trị |
|---|---|
| Task | [M1-READINESS](../tasks/M1-READINESS.md) |
| Status | CLOSED sau recheck 9/9 |
| Resume | W3 sửa fixture, W4/W7 kiểm lại |

Lượt Chromium đầu xác nhận record có readiness stable và PNG crop, nhưng assertion chú thích Studio thất bại vì body cao vượt viewport. Studio báo ảnh partial theo nhánh ưu tiên. Fixture ngắn được dùng cho các ca cần ảnh đủ vùng. Fixture riêng của ca cuộn giữ body cao. Assertion giữ nguyên nội dung mong đợi, đổi sang locator chờ render. [Kết quả kiểm lại](../../../qa/artifacts/capture-readiness-report.json).
