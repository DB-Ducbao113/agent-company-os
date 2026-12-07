# LIQUID-GLASS-MOTION

| Mục | Giá trị |
| --- | --- |
| Trạng thái | W8 PASS kỹ thuật, W9 bàn giao. |
| Phụ thuộc | [Afterlight Liquid Glass](LIQUID-GLASS-STUDY.md) và [menu Afterlight](LIQUID-GLASS-MENU.md) |
| Phạm vi | Cho nền biển chuyển động ngay khi mở trang. Thấu kính, thanh menu và panel dùng cùng khung hình của dòng chảy. |
| Allowlist | `animejs-rebuild/afterlight.html`, `animejs-rebuild/src/afterlight*`, tài liệu demo, hồ sơ workflow và `qa/artifacts/liquid-glass-study/motion/`. |
| Kiểm tra | Build, ảnh cách nhau theo thời gian khi con trỏ đứng yên, dừng và chạy tiếp, menu mở, chế độ giảm chuyển động, cảm ứng và CSS fallback khi WebGL tắt. |
| Điều kiện đạt | Dòng sóng chuyển động khi không thao tác, phần kính đồng bộ với nền, điều khiển và tùy chọn giảm chuyển động hoạt động. |
| Bằng chứng | [Playwright trên bốn viewport](../../../qa/artifacts/liquid-glass-study/motion/results.json) · [Clip bản chạy 4,64 giây](../../../qa/artifacts/liquid-glass-study/motion/afterlight-motion.mp4) |
| resumeStage | W9. Chờ người dùng xem chuyển động. |
