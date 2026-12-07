# A1-SCAN-001-COMMIT-BUG-01 — fixture đổi cấu trúc bản thảo

| Trường | Giá trị |
|---|---|
| Trạng thái | CLOSED sau W7 |
| Phát hiện | RT28 trả BAD_MESSAGE cho bản thảo inventory hợp lệ trong Chromium. |
| Quay về | W3, harness `qa/test_audit_runtime.py` |
| Nguyên nhân | Chuyển object trực tiếp qua `chrome.scripting.executeScript` trong harness làm mất trường `scope.regionNodeKey: null`. Protocol yêu cầu đủ hai trường scope. |
| Sửa | Chuyển JSON string qua ranh giới inject, parse trong isolated world trước khi gửi envelope runtime và serialize response khi trả về harness. |
| Kiểm lại | RT28 kiểm provenance, ID/hash và job succeeded. RT30 xác nhận replay từ document mới bị từ chối với REQUEST_CONFLICT vì khác actor của receipt gốc. |

[Báo cáo runtime và lịch sử](../../../qa/artifacts/audit-runtime-report.json)
