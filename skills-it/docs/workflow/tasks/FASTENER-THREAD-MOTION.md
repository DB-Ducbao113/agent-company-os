# FASTENER-THREAD-MOTION

| Mục | Giá trị |
| --- | --- |
| Trạng thái | W8 PASS kỹ thuật, W9 bàn giao. |
| Phụ thuộc | [Threadworks toàn màn hình](FASTENER-MOTION-STUDY.md). |
| Phạm vi | Cho đai ốc xoay quanh trục riêng và dịch chuyển dọc ren trong cảnh Assembly. |
| Allowlist | `animejs-rebuild/src/fastener-model.js`, `animejs-rebuild/src/fastener.js`, hồ sơ workflow và `qa/artifacts/animejs-home-rebuild/fastener/thread-motion/`. |
| Phương án | Đồng bộ góc và quãng đường bằng bước ren chung. Dừng xoay riêng khi đai ốc rời đầu bu-lông. Nút lắp/tháo chạy vừa đủ chậm để đọc chuyển động, thanh trượt và cuộn dùng cùng đường đi. Dấu trên một mặt đai ốc cho thấy hướng xoay. |
| Kiểm tra | Vite build. Playwright với cuộn xuôi/ngược, Enter, slider, reset, mobile giả lập và giảm chuyển động. Đo quan hệ góc và phần dịch chuyển, mốc nhả ren và đường đi ngược. |
| Điều kiện đạt | Một bước ren ứng với một vòng xoay khi còn ăn khớp. Sau khi nhả ren, đai ốc tiếp tục tách dọc trục. Lắp lại đi ngược đúng quỹ đạo. |
| Kết quả | Mô hình tháo khoảng 8,93 vòng trước khi đai ốc rời ren. Raycast lấy mẫu tại năm vị trí đang ăn khớp cho khoảng hở dương. Build và Chrome đạt các ca cuộn hai chiều, Enter, slider, reset, mobile giả lập, giảm chuyển động và WebGL tắt. |
| Bằng chứng | [Kết quả đo](../../../qa/artifacts/animejs-home-rebuild/fastener/thread-motion/results.json) · [Clip thao tác](../../../qa/artifacts/animejs-home-rebuild/fastener/thread-motion/threadworks-unscrew.mp4) |
| resumeStage | W9, người dùng xem chuyển động ở Assembly. |
