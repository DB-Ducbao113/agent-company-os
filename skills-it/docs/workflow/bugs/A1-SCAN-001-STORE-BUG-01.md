# A1-SCAN-001-STORE-BUG-01 — công bố lại cùng binding bị từ chối

| Trường | Giá trị |
|---|---|
| Trạng thái | CLOSED sau W7 |
| Phát hiện | W4, ES01 trong Chromium thật. Lượt đầu 9 PASS, 1 FAIL. |
| Quay về | W3, `extension/audit/ephemeral-analysis.js` |
| Nguyên nhân | Đọc object từ `storage.session` có thể trả thứ tự khóa khác với object xác định trong code. So sánh chuỗi JSON từ chối hai binding có cùng giá trị. |
| Sửa | So sánh từng trường định danh binding. |
| Kiểm lại | ES01 publish hai lần cùng ref sau tạo lại adapter. Final STORE 10/10, nguồn ổn định và profile đã được dọn. |

[Lịch sử và báo cáo STORE](../../../qa/artifacts/ephemeral-analysis-report.json)
