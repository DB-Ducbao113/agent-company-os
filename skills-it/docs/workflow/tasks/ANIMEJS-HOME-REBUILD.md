# ANIMEJS-HOME-REBUILD

| Mục | Giá trị |
| --- | --- |
| Trạng thái | W8 PASS kỹ thuật, W9 bàn giao |
| Phụ thuộc | [Quy trình component](../COMPONENT-REBUILD.md), SDD 03, 17 và 18 |
| Giao diện | Khảo sát trang chủ Anime.js trên desktop và mobile. Dựng bản chạy local có thiết kế riêng, giữ các vai trò điều hướng, chữ, demo chuyển động và điều khiển tương tác được khảo sát. Dùng thư viện Anime.js có sẵn giấy phép MIT. |
| Rebuild Lens | Chế độ Chrome DevTools Protocol tùy chọn trong helper Playwright và chỉ dẫn trong kế hoạch MCP. Đo font render, CSS nguồn khớp với component và liệt kê resource của trang đã chọn. |
| Allowlist | `animejs-rebuild/`, `qa/artifacts/animejs-home-rebuild/`, `mcp-server/browser_review_playwright.py`, `mcp-server/server.py`, `mcp-server/README.md`, tài liệu quy trình và hồ sơ task. |
| Kiểm tra | Chrome thật trên nguồn, Chrome desktop/mobile trên bản dựng, hiệu ứng hai chiều, bàn phím và giảm chuyển động. Kiểm CDP có/không bật, báo cáo nguồn và tool MCP. |
| Điều kiện đạt | Có bản build chạy và ảnh kiểm, báo cáo nguồn phân biệt chứng cứ và suy luận, helper dùng cờ rõ ràng. Không tăng quyền cài extension. |
| Bằng chứng | [Báo cáo Chrome và gói chạy](../../../qa/artifacts/animejs-home-rebuild/report.md), 28 mốc nguồn desktop, hai ảnh viewport và MCP stdio. |
| resumeStage | W9. Chờ người dùng xem hai trang local. |
