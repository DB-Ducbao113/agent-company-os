# FRONTEND-FRAME-EXTRACTION

| Mục | Giá trị |
| --- | --- |
| Trạng thái | W8 PASS kỹ thuật, W9 bàn giao quy trình và bằng chứng. |
| Phạm vi | Thu dãy PNG theo cùng vị trí ở hai chiều, ghi DevTools, đưa quy trình vào Capture Pack, Observation Pack, MCP và skill. |
| Phụ thuộc | [Capture Rebuild Lens](ANIMEJS-CAPTURE-REBUILD.md), [bóc frontend Anime.js](ANIMEJS-SOURCE-EXTRACTION.md), Chrome và Playwright hiện có. |
| Allowlist | Helper và kế hoạch trong `mcp-server/`, brief xuất của extension, QA và hồ sơ workflow, skill frontend-extraction của người dùng. |
| Kiểm tra | Thử trên Chrome với nguồn và localhost, kiểm dãy ảnh và số đo, chạy MCP stdio và kiểm brief xuất, xác thực skill. |
| Điều kiện đạt | Agent nhận được quy trình có thể thực thi từ gói và MCP, có PNG theo mốc hai chiều và có ranh giới giữa mã frontend nhận được và mã dự án. |
| Kết quả | 164 PNG nguồn trên hai viewport và một lượt quét hẹp. Có clip cuộn thật. Kiểm PNG, hai chiều, SHA-256, chế độ wheel, ZIP extension, kế hoạch MCP stdio và skill. |
| Bằng chứng | [Báo cáo và clip](../../../qa/artifacts/frontend-frame-extraction/report.md) · [Quy trình](../FRONTEND-EXTRACTION.md). |
| Skill | [Quy trình crawl theo route và trạng thái](../../../skills/frontend-reconstruction-specialist/references/crawl-playwright.md) ghi lại các thao tác đã kiểm trên Home, Docs Search và Editor. |
| resumeStage | W9. Các tiến trình Chrome và MCP tải bản cập nhật ở lần nạp tiếp theo. |
