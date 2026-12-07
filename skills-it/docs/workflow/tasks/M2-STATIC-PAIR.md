# M2-STATIC-PAIR — ghép và đối chiếu hai bản chụp

| Trường | Giá trị |
|---|---|
| Status / resumeStage | PASS kỹ thuật / W9 review repair pack |
| Owner | Codex |
| SDD nguồn | 04 §3.10, 10 §2–3, CMP-01…06 |
| Phụ thuộc | M1-CAPTURE-V2 và M2-PIXELS có bằng chứng Chromium |
| Scope | Chọn hai bản chụp, xác nhận vùng/trạng thái, kiểm điều kiện, lưu cặp bất biến, xem hai ảnh/overlay/diff và mở lại |
| Allowlist | Module Comparison, source retention, pixel engine/worker, Studio UI/CSS, QA và tracking liên quan |

Studio dùng trực tiếp kho IndexedDB của extension như luồng đọc capture. Cặp lưu SHA-256 của hai capture và recipe. Transaction kiểm lại nguồn và ghim hai bản chụp, xử lý riêng lỗi dữ liệu và các điều kiện chỉ tham khảo. Candidate dùng loopback theo SDD 02. Cặp lấy cả hợp hai ảnh, căn góc trên trái và giữ nguyên pixel đầu vào. Worker tính ảnh để có thể dừng mà vẫn giữ cặp.

Acceptance gồm cặp hợp lệ và thiếu điều kiện, lỗi hash/PNG, race nguồn, quyền bảo toàn bằng chứng, xem lại sau reload, fit/100%, overlay, diff và phần dư. Chạy Chromium cùng test golden sẵn có. Repair pack, annotation và nghiệm thu người dùng tiếp tục theo các bước sau.

Studio mở So sánh từ bản chụp hoặc danh sách phân tích. Người dùng chọn vai trò và xác nhận cùng vùng/trạng thái cho mỗi cặp. Cặp chỉ tham khảo lưu được nếu ảnh hợp lệ, kèm lý do. Cặp có lỗi integrity hiển thị chẩn đoán và yêu cầu chụp lại. Worker chỉ tính khi cặp đã lưu còn đủ điều kiện và ảnh PNG được xác minh lại.

W4–W7 kiểm 5 nhóm trên Chromium 158.0.8127.18. Hai ảnh crop 320×240 và 240×320 có hợp 96.000 px, 38.400 px chỉ thuộc một ảnh, sai khác 40% và MAE 102. Kết quả giữ góc trong suốt ngoài hai ảnh và tô vàng đúng phần dư. Kiểm cả fit/100%, hủy và tính lại, hash cặp, ảnh PNG đổi byte, dữ liệu legacy, candidate ngoài loopback, lệch môi trường, và race ngay trong transaction. Capture đã ghép giữ tham chiếu sau prune. [Báo cáo Chromium](../../../qa/artifacts/static-comparison-report.json).

Rà layout tại [desktop](../../../qa/artifacts/static-comparison-desktop.png) và [mobile](../../../qa/artifacts/static-comparison-mobile.png). Detector toàn Studio còn báo contrast và cỡ chữ ở các vùng cũ. Màn so sánh dùng giao diện hiện có, có nhãn điều khiển, báo lỗi, tiến độ và keyboard focus. W5 review hủy worker, thu hồi object URL, khóa transaction và fingerprint các nguồn phụ thuộc.

Regression Chromium gồm ZIP v1/v2 15/15, replay 7/7 đạt 99,53–99,97%, repository 61/61, retention 45/45, ghi phiên và checkpoint 12/12. Node integration 11/11, 5 golden pixel và 1 ca overlay. User acceptance chưa có. Gói sửa, annotation và nghiệm thu tiếp tục theo SDD 11.
