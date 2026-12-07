# ANIMEJS-LOCAL-WEB

| Mục | Giá trị |
| --- | --- |
| Trạng thái | W8 PASS kỹ thuật, W9 bàn giao các luồng Motion Lab tại localhost. |
| Phụ thuộc | [Motion Lab](ANIMEJS-HOME-REBUILD.md), [Anime.js upstream](ANIMEJS-UPSTREAM-LOCAL.md), các tuyến công khai Home, Learn, Docs và Editor. |
| Phạm vi | Phân tích đường chạy local của site tham chiếu và bổ sung các luồng học, tra cứu, tìm kiếm, chỉnh chuyển động và mở ví dụ vào Motion Lab với thiết kế riêng. |
| Allowlist | `animejs-rebuild/` trong các entry Home, Learn, Docs, Editor và module dùng chung, `qa/artifacts/animejs-local-web/`, hồ sơ workflow. |
| Phương án | Giữ nhận diện Motion Lab. Learn dẫn từng bài vào thực hành. Docs dùng mục lục và chỉ mục tìm kiếm local. Editor dùng một mặt làm việc sáng, preview tối và bộ thông số thay đổi trực tiếp animation Anime.js. |
| Kiểm tra | Vite build, Playwright điều hướng, tìm kiếm, mở bài học, chỉnh preview, play/pause/scrub, copy/tải mã, desktop, tablet và mobile. |
| Điều kiện đạt | Các luồng học và chỉnh sửa chạy tại localhost từ mã có giấy phép. Báo cáo ghi phần website công khai đã quan sát và phạm vi quyền đã xác minh. |
| Bằng chứng | [Phân tích nguồn và bản local](../../../qa/artifacts/animejs-local-web/report.md) · [Playwright trên ba viewport](../../../qa/artifacts/animejs-local-web/results.json). |
| resumeStage | W9. Bản local ở cổng 4179, ví dụ gốc ở cổng 4182. |
