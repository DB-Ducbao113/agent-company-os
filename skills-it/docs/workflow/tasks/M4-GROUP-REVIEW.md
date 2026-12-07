# M4-GROUP-REVIEW — ghép cặp và duyệt theo phiên bản bộ tham chiếu

| Trường | Giá trị |
|---|---|
| Owner / Milestone | Codex / M4 |
| Status / resumeStage | PASS kỹ thuật / W9 → W0 của 13-WORK-04 |
| Nguồn | SDD 04 §3.8–3.10, 10–11, SDD 13 v0.3 §2.3 và §3, 13-REQ-03/04, 13-TC-04/05/06 |
| Phụ thuộc | M4-GROUP-STUDIO, M4-CAPTURE-GROUP, ghép cặp M2 và duyệt M3 đã PASS đúng phạm vi |
| Scope / allowlist | Comparison và group record/repository, Studio nhóm/so sánh/báo cáo và CSS liên quan, kiểm thử Chromium, tracking và bằng chứng |

W0–W2. Từ một mục đã lưu, Studio khóa ảnh nguồn và xác minh đủ bộ ba nhóm, phiên bản, mục cùng CaptureRef trong giao dịch thêm cặp. Cặp độc lập giữ dữ liệu cũ. Mỗi mục có lịch sử cặp và lựa chọn báo cáo hiện hành trên trình duyệt này, kiểm lại báo cáo và nguồn khi tổng hợp. Chỉ tính report accepted còn đủ điều kiện và có cùng hash cặp. Lựa chọn lưu theo phiên bản, độc lập với Group và ReviewReport bất biến. Cặp ghim phiên bản đã mở khi tab khác lưu bản mới. Sửa metadata nhóm vẫn tạo phiên bản mới.

| Check | Kết quả Chromium |
|---|---|
| C01 | PASS. UI khóa nguồn, giới hạn viewport sai ở chế độ tham khảo và chặn duyệt. Repository từ chối revision, mục, hash hoặc nguồn không khớp. Cặp lưu đúng phiên bản khi tab khác thêm revision. |
| C02 | PASS. Chọn báo cáo đã duyệt của từng mục phải trả đúng report khi mở. Chỉ tính đủ khi cả hai mục bắt buộc đạt. Phiên bản thay ảnh/required có kết quả riêng. Phiên bản chỉ gồm mục tùy chọn chưa có kết luận. |
| C03 | PASS. Report khác mục, report bị sửa và PNG nguồn hỏng đều không được tính duyệt. Mục còn lại vẫn duyệt được. Xóa nhóm có cặp thật bị chặn. |
| C04 | PASS. Lựa chọn tồn tại sau tải lại và đổi giữa hai tab đã mở ma trận. Kiểm không tràn ở 1440, 768, 390 px. Hồi quy cặp tĩnh 5/5, ma trận 4/4, repository nhóm 5/5 và hai vòng sửa 4/4. |

W3 thêm kiểm tra revision trong giao dịch Comparison, đường dẫn ghép cặp có nhóm và mục, đường dẫn mở report chính xác và bộ chọn báo cáo trong ma trận. Lựa chọn dùng bộ nhớ cục bộ của trình duyệt. Phiên bản cũ vẫn có thể nhận thêm cặp, mỗi cặp dùng ảnh gốc đã lưu trong phiên bản đó.

W4–W6 ghi nhận **M4-GROUP-REVIEW-BUG-01** trong harness. Ca duyệt thứ hai dùng lại Studio, checklist vẫn mở từ ca trước. Helper bấm vào summary rồi chờ ô vừa bị đóng. Kết quả mong đợi là mở checklist nếu cần, sau đó điền. Sửa ở W3 của kiểm thử và kiểm lại từ W4. Không thay đổi runtime trong lần sửa. [Bằng chứng lần đầu](../../../qa/artifacts/group-review-initial-run.json).

W5–W7 rà thêm listener theo vòng đời ma trận và giữ kết quả xác minh mới nhất cho từng lựa chọn. Cấu hình lint app trả 0 lỗi, 0 cảnh báo. Chromium 158.0.8127.18 chạy với ảnh chụp thật từ fixture và IndexedDB trong profile tạm. 4/4 nhóm đạt trên fingerprint cuối. Các hồi quy Node đạt 11 kiểm tích hợp với API doubles, 5 pixel golden và 1 ca overlay. Báo cáo xác nhận profile đã dọn và SHA-256 khớp nguồn hiện tại. [Báo cáo chính](../../../qa/artifacts/group-review-report.json) · [Hồi quy](../../../qa/artifacts/group-review-regressions/).

Đã xem ảnh ma trận ở cả ba kích thước và xác nhận nhãn, lịch sử cặp cùng bộ chọn báo cáo hiển thị trong khung. [Desktop](../../../qa/artifacts/group-review-desktop.png) · [Tablet](../../../qa/artifacts/group-review-tablet.png) · [Mobile](../../../qa/artifacts/group-review-mobile.png).

W8 PASS kỹ thuật trong fixture, đã đóng BUG-01. Nghiệm thu người dùng và ca sáu tổ hợp chụp M4 vẫn chờ. W9 chuyển sang đọc phạm vi ZIP nhóm và brief của 13-WORK-04.
