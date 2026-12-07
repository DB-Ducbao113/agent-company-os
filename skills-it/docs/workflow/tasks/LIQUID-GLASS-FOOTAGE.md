# LIQUID-GLASS-FOOTAGE

| Mục | Giá trị |
| --- | --- |
| Trạng thái | W8 PASS kỹ thuật, W9 bàn giao. |
| Phụ thuộc | [Bản motion Afterlight](LIQUID-GLASS-MOTION.md) cung cấp bố cục, điều khiển và khúc xạ. |
| Phạm vi | Dùng cảnh sóng quay thật từ nguồn 4K làm nền. Khúc xạ thấu kính và menu cập nhật theo video. |
| Allowlist | `animejs-rebuild/afterlight.html`, `animejs-rebuild/src/afterlight*`, `animejs-rebuild/src/assets/night-surf-*`, README demo, hồ sơ workflow và `qa/artifacts/liquid-glass-study/`. |
| Đầu vào và đầu ra | Clip drone 3840 × 2160 có giấy phép sử dụng, bản lặp 4K cho desktop, bản 720p từ cùng clip cho màn hình nhỏ và poster lấy từ video. |
| Kiểm tra | FFprobe, Vite build, Playwright trên Chrome với desktop, mobile, giảm chuyển động và WebGL tắt. So sánh khung hình khi phát và tạm dừng ở nền, thấu kính và menu. |
| Điều kiện đạt | Sóng tiến và vỡ tự nhiên. Nền và kính cùng đổi theo video. Menu, kéo kính, phát lặp, dừng và phát lại hoạt động. Video vẫn phát với kính CSS khi WebGL tắt. |
| Kết quả | Build đạt. FFprobe xác nhận hai bản 30 fps, mỗi bản 276 khung. Chrome kiểm được nền, thấu kính, menu và panel cập nhật khi phát, ảnh giống nhau khi dừng, video phát lặp, kéo kính bằng cảm ứng giả lập, giảm chuyển động và fallback WebGL. |
| Bằng chứng | [Kết quả Chrome](../../../qa/artifacts/liquid-glass-study/footage/results.json) · [Clip từ bản chạy](../../../qa/artifacts/liquid-glass-study/footage/afterlight-video-demo.mp4) |
| resumeStage | W9, xem bản quay thật trên trang local. |
