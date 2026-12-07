# A1-VIEW-SAVE-BUG-02 — giữ tối đa 10 bản chưa tham chiếu

| Trường | Giá trị |
|---|---|
| Trạng thái | CLOSED |
| Phát hiện | Review W5 thấy đường Save gọi primitive lưu bất biến mà chưa áp dụng retention của người dùng. |
| Quay về | W3 allowlist analysis-repository, source-retention, record-controls, UI nhắc giới hạn và QA native. |
| Sửa | Chạy cleanup với source graph guard và ghi bản mới trong cùng transaction. Giữ bản user vừa lưu và nguồn đang được tham chiếu. Nếu graph chưa xác minh được, rollback transaction. |
| Check | Studio V08 giữ đúng 10 bản sau Save. Repository 61/61 và source guards 45/45. |
