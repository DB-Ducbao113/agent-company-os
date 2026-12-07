# ANIMEJS-CAPTURE-REBUILD

| Mục | Giá trị |
| --- | --- |
| Trạng thái | W8 PASS kỹ thuật, W9 bàn giao bản local và bằng chứng Rebuild Lens. |
| Phụ thuộc | [Motion Lab đang chạy](ANIMEJS-LOCAL-WEB.md), [DevTools review](ANIMEJS-DEVTOOLS-SOURCE-REVIEW.md), extension, MCP và Playwright. |
| Phạm vi | Lấy Capture Pack của animejs.com bằng extension, dùng ảnh và số đo để dựng các component và thao tác tương ứng trong Motion Lab local. |
| Allowlist | `animejs-rebuild/`, bằng chứng `qa/artifacts/animejs-capture-rebuild/`, inbox Rebuild Lens cho ZIP mới và hồ sơ workflow. |
| Kiểm tra | Nhập ZIP và đọc ảnh, brief, kế hoạch MCP cùng capture ID. Kiểm trạng thái mặc định, tương tác, desktop và mobile, chạy build và xem cảnh trong Chrome. |
| Điều kiện đạt | Các quyết định dựng có căn cứ từ Capture Pack và quan sát trực tiếp. Bản local có thiết kế riêng và các thao tác trong phạm vi hoạt động. |
| Kết quả | Bảy capture nguồn, hai capture local và một phiên quan sát được mở bằng MCP. Vite build và Chrome qua các luồng trong phạm vi. Hero nguồn chỉ có ảnh trong viewport và Editor chỉ có brief heading cùng checkpoint bảng điều khiển trên Home. |
| Bằng chứng | [Báo cáo](../../../qa/artifacts/animejs-capture-rebuild/report.md) · [Playwright](../../../qa/artifacts/animejs-capture-rebuild/local-results.json) · [Clip](../../../qa/artifacts/animejs-capture-rebuild/motion-lab-rebuild.mp4). |
| resumeStage | W9. Bản cập nhật chạy ở cổng 4179. Chờ người dùng xem bản dựng. |
