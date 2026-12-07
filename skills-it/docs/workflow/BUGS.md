# Bug register

Đây là bảng theo dõi lỗi được báo qua dispatcher, đặc biệt lỗi người dùng phát hiện. Mỗi hàng phải liên kết tới bug card chi tiết trong [`bugs/`](bugs/) được tạo theo [`_BUG_TEMPLATE.md`](_BUG_TEMPLATE.md). Orchestrator chịu trách nhiệm ghi nhận và theo dõi; role/task owner chịu trách nhiệm điều tra, sửa và kiểm regression.

Các bug cards lịch sử có trước 2026-12-07 vẫn là hồ sơ chuẩn của task tương ứng và chưa được backfill vào bảng này. Từ ngày này, mỗi user-reported bug mới phải được thêm vào register ngay khi nhận diện, kể cả khi chưa tái hiện được; giữ status `OPEN` và owner `TRIAGE` khi chưa rõ nguyên nhân, không ghi nguyên nhân như đã xác minh.

| Bug ID | Ngày báo | Tóm tắt / expected → actual | Affected task | Owner role / agent | Severity | Status / resumeStage | Regression / prevention | Evidence / bug card |
|---|---|---|---|---|---|---|---|---|
| — | — | Chưa có user-reported bug mới được ghi trong register | — | — | — | — | — | — |

## Quy tắc cập nhật

- Dùng ID `<TASK-ID>-BUG-##` nếu task sở hữu đã rõ; nếu chưa rõ, dùng `USER-YYYYMMDD-NN` và liên kết task/owner sau triage.
- Ghi đúng báo cáo của người dùng, expected/actual, bước tái hiện và bằng chứng có sẵn; redact token, cookie, secret và dữ liệu cá nhân.
- Nếu chưa rõ root cause/owner, để status `OPEN` và owner `TRIAGE`; sau khi xác minh, đổi owner sang role/module chịu nguyên nhân, không chỉ nơi biểu hiện.
- Mỗi lỗi phải có bước quay về W1/W2/W3/W4, resumeStage, dependency bị chặn và regression check hoặc lý do không cần thêm test.
- Chỉ đổi sang `CLOSED` sau khi root cause đã xử lý, regression và checks bắt buộc đạt trên source cuối, clean/recheck xong. Học được điều tổng quát thì cập nhật test hoặc skill/reference tương ứng.
- Không xóa hàng đã đóng; giữ lịch sử và liên kết tới evidence ban đầu.
