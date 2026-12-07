# M4-RESPONSIVE-QA — sáu tổ hợp Xưởng Mực

| Trường | Giá trị |
|---|---|
| Owner / Milestone | Codex / M4 |
| Status / resumeStage | PASS kỹ thuật / W9 |
| Nguồn | SDD 12 §2, SDD 13 v0.3, 13-WORK-05, 13-TC-01…08 |
| Phụ thuộc | M4-CAPTURE-GROUP, M4-GROUP-STUDIO, M4-GROUP-REVIEW, M4-GROUP-PACK |
| Allowlist | QA fixture, báo cáo, kịch bản tester và tracking |

W0–W2. Build React/TypeScript Xưởng Mực vào thư mục tạm và phục vụ cùng bản nguồn HTML với hai origin loopback. Dùng Chromium profile tạm. Chụp ảnh mới tại 390 × 844, 768 × 1024, 1440 × 900, mỗi viewport có Hồng phấn và Vàng nghệ. Lưu phiên bản nhóm sau mỗi lần thêm nguồn để retention bảo vệ refs. Phiên bản sáu mục là đối tượng ghép/duyệt. Các xác nhận trong profile test do runner nhập.

| Check | Kết quả |
|---|---|
| C01 | PASS. Sáu cặp Capture v2 độc lập, đủ điều kiện và 0 pixel khác. Width/height, Hồng phấn/Vàng nghệ và ảnh thuộc đúng mục. |
| C02 | PASS. Ghép lệch viewport hoặc ảnh mới sau khi reset nhận dạng phiên fixture đều chỉ tham khảo. Bản dựng sai màu cho 2.094 pixel khác và tạo repair ZIP đúng report. Cặp bản dựng đã sửa về 0 pixel khác. |
| C03 | PASS. Sáu report của fixture tạo kết luận đúng revision. ZIP đầy đủ 6 mục, ZIP chọn 1 mục ghi 5 mục bắt buộc bị bỏ. Thay ảnh gốc tạo revision mới 0/6. PNG hỏng hạ revision cũ còn 5/6 và chặn tải bản đầy đủ. |
| C04 | PASS. Chromium 158.0.8127.18, profile tạm đã dọn, source SHA-256 khớp. So cặp và duyệt trên fixture, các xác nhận do runner nhập. |

W3–W7 chạy `python -B qa/test_responsive_workflow.py`. Lần đầu harness đọc nhầm trường `changedPixelCount` của repair ZIP từ kết quả pixel engine `changedPx`. Sửa trợ giúp đo và kiểm lại với nguồn cuối. [Lần đầu](../../../qa/artifacts/responsive-workflow/initial-run.json) · [Báo cáo](../../../qa/artifacts/responsive-workflow/report.json).

[Ma trận](../../../qa/artifacts/responsive-workflow/matrix.png) · [Repair ZIP vòng đầu](../../../qa/artifacts/responsive-workflow/repair-before.zip) · [ZIP đủ](../../../qa/artifacts/responsive-workflow/reference-full.zip) · [ZIP một mục](../../../qa/artifacts/responsive-workflow/reference-mobile-rose.zip).

W8 ghi PASS kỹ thuật cho 13-WORK-05. W9 giữ quyết định sử dụng ở phạm vi section thực tế riêng. [Kịch bản tester](../../../qa/MANUAL-RESPONSIVE-AND-MOTION.md).
