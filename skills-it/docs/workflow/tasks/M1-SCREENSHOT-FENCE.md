# M1-SCREENSHOT-FENCE — cùng tài liệu và crop theo bitmap

| Trường | Giá trị |
|---|---|
| Nguồn | SDD 03, 06 §2.2/2.4/3.1 |
| Phạm vi | Picker và capture trang giữ browser documentId. Kiểm tab/document/viewport trước và sau API. Dùng chung khoảng cách screenshot với observation. Crop làm tròn biên từ bitmap thật. |
| Phụ thuộc | Capture legacy và A2 checkpoint |
| Allowlist | `extension/background.js`, `extension/screenshot-capture.js`, `extension/audit/observation-checkpoint.js`, QA và tracking |
| Kiểm tra | Capture trang/picker Chromium, kho ảnh crop thực, fixture chuyển tài liệu, regression crop và observation. |
| Resume | W8 cho fence hiện tại, trước gate readiness. |

Các bước đo readiness, root, môi trường và atomic Capture v2 tiếp tục theo hợp đồng SDD 04/06.

Chromium đã thử capture trang, picker main frame và thay document thật sau khi API trả ảnh. Fixture thay document chờ ID mới trước khi gọi hậu kiểm. Kết quả lỗi giữ nguyên capture mới nhất đã lưu. Test crop kiểm biên phân số. [QA Chromium](../../../qa/artifacts/capture-pack-report.json)
