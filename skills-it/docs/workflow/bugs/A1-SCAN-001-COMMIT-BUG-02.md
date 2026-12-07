# A1-SCAN-001-COMMIT-BUG-02 — mã lỗi từ factory

| Trường | Giá trị |
|---|---|
| Trạng thái | CLOSED sau W7 |
| Phát hiện | RT28 gửi ID record do content tự điền. Factory từ chối nhưng trả INTERNAL_ERROR. |
| Quay về | W3, factory tùy theo protocol trong `extension/audit/runtime.js` |
| Nguyên nhân | Factory ném Error thông thường. Epoch của controller ánh xạ lỗi chưa có mã thành INTERNAL_ERROR trước khi caller xử lý. |
| Sửa | Factory dùng AuditControlError với mã BAD_MESSAGE cho bản thảo vi phạm hợp đồng. |
| Kiểm lại | RT28 nhận BAD_MESSAGE, rồi bản thảo hợp lệ của cùng job vẫn hoàn tất. |

[Báo cáo runtime và lịch sử](../../../qa/artifacts/audit-runtime-report.json)
