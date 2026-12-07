# A1 VIEW và SAVE — Studio và lịch sử phân tích

| Trường | Giá trị |
|---|---|
| Phụ thuộc | SCAN001 native collector, A1-RULE-001, DATA003/004 và PROTO |
| Phạm vi VIEW | Popup quét có chủ đích và mở Studio. Đọc bản tạm theo tab nguồn đã xác minh. Render scope, coverage, limits, evidence, mức xác minh và đề xuất. |
| Phạm vi SAVE | User bấm lưu. Dùng ID/hash do worker đã cấp, ghi repository bất biến, mở lại theo ID, list/cursor và xóa có guard. |
| Allowlist | Protocol/router/runtime, ephemeral store, audit record handlers, popup/Studio, QA/report và tracking. |
| Kiểm tra | Native UI quét, đọc, lưu/lặp cùng request, mở lại sau restart và xóa khỏi lịch sử. Từ chối content sender, stale ref và repo đang bận. Kiểm screenshot desktop/mobile và regression. |
| Resume | W3 VIEW provider trước, sau đó SAVE provider và UI dùng chung. |

GET_CURRENT_ANALYSIS chỉ dùng DTO `{tabId}` từ popup/Studio, kết quả `{record}` hoặc AUDIT_RESULT_EXPIRED, đọc native binding qua worker. SAVE/DELETE dùng pending receipt, immutable repository và một queue mutation. Khi restart, pending chỉ xác nhận hiệu ứng đã quan sát, nếu còn mơ hồ trả JOB_INTERRUPTED và cho tạo thao tác mới. Dữ liệu tạm chỉ có hạn mức session. Lịch sử đã lưu độc lập với tab nguồn.

W8 PASS. Studio **8/8** gồm popup và route native, scope/bằng chứng, desktop/tablet/mobile, giữ nguyên ID/hash, mở lại sau khi đóng tab nguồn và restart worker, xóa có xác nhận, và retention 10 bản. Repository 61/61 và source guards 45/45. [Studio](../../../qa/artifacts/analysis-studio-report.json)
