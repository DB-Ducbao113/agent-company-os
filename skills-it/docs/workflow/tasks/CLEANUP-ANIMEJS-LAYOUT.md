# CLEANUP-ANIMEJS-LAYOUT

| Mục | Giá trị |
| --- | --- |
| Trạng thái | W8 PASS. Đã tách nguồn Anime.js khỏi QA và dọn các dự án thử. |
| Phạm vi | Giữ extension, MCP, skill và bản animejs.com local. Dọn QA, fixture và bản demo thử trong workspace (khi đó `Extension-v1`, nay `skills-it`). |
| Phụ thuộc | [ANIMEJS-SITE-LOCAL](ANIMEJS-SITE-LOCAL.md) và các manifest nguồn. |
| Allowlist | `animejs-site-local`, `qa`, `animejs-rebuild`, `animejs-upstream`, `careers-rebuild`, `mcp-server/demo`, hướng dẫn đang dùng và skill cài tương ứng. |
| Kiểm tra | SHA-256 dữ liệu chuyển, Chrome trên localhost, đường dẫn runtime và MCP stdio. |
| Điều kiện đạt | Workspace extension còn trang Anime.js, site đọc tài nguyên độc lập với QA và skill dùng lại được. |
| Kết quả | Đưa `qa/`, Motion Lab, checkout thử thư viện Anime.js, Careers, demo MCP và script kiểm thử của trang vào Thùng rác. Kiểm SHA-256 của 89 asset, 48 tệp JS/CSS dự phòng và ZIP gh-pages. Chrome qua Home desktop/mobile, Learn, Search và Editor sau khi đổi nguồn. Kiểm lại sáu route public, video Range và MCP sau khi dọn QA. |
| resumeStage | W9. [Anime.js local](http://127.0.0.1:4190/) chạy từ `animejs-site-local`. Quy trình dùng lại nằm trong [skill](../../../skills/frontend-reconstruction-specialist/SKILL.md). |
