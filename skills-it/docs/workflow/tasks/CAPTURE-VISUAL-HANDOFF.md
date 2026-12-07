# CAPTURE-VISUAL-HANDOFF — Lớp hiển thị và điều kiện duyệt ảnh

| Mục | Giá trị |
|---|---|
| Trạng thái | PASS kỹ thuật · W9 |
| Phụ thuộc | [Brief số đo](REBUILD-BRIEF-MEASUREMENTS.md), [Rebuild Lens MCP](REBUILD-LENS-MCP.md), SDD 09 và SDD 10 |
| Phạm vi | Desktop Careers và ảnh bằng chứng. Capture Pack, brief, caption so sánh trong Studio, MCP `get_capture_brief` và kế hoạch kiểm theo từng phần bằng Playwright theo yêu cầu bổ sung. |
| Allowlist | `extension/rebuild-appearance.js`, `extension/capture-pack.js`, `extension/studio-comparison.js`, `mcp-server/{snapshots.py,server.py,browser_review_playwright.py,README.md}`, `qa/{test_rebuild_visual_handoff.py,package_rebuild_lens_mcp.py}`, `AGENTS.md`, bằng chứng và tracking của task |
| Kiểm tra | Chrome thật xuất gói hai hero cùng rect và chữ, khác gradient và lớp trang trí. Đọc brief và PNG qua MCP stdio. Kiểm gói cũ, crop và zoom. Chạy hồi quy Capture Pack, Static Comparison và MCP. |
| Tiêu chí | Brief chỉ ra gradient, lớp trang trí, tọa độ, phần tử cha, thông tin xếp lớp quan sát được và tài nguyên kèm trạng thái. MCP trả cùng dữ liệu có cấu trúc và phạm vi so ảnh. Studio phân biệt crop, viewport và DPR/zoom. Ca legacy, PNG và quy tắc duyệt ảnh hiện có tiếp tục hoạt động. |
| resumeStage | W9 để dùng bản cập nhật trên capture thực tế |

SDD 09 giữ hash capture và số tệp ZIP hiện có. Thêm projection có phiên bản trong `assets.json` từ dữ liệu chụp đã ghi. Projection có giới hạn và không suy diễn thứ tự vẽ của trình duyệt. SDD 10 tiếp tục dùng preflight của cặp và báo cáo duyệt. [Ca desktop gây lỗi](../bugs/GOLDEN-OWL-HERO-VISUAL-REVIEW.md)

## W4–W9

- Chrome 158 chụp hai hero 650 × 220 có cùng rect và chữ. Brief và manifest nguồn ghi gradient tuyến tính, SVG có tên, vị trí và hash. Bản thử ghi gradient xuyên tâm và viền `::before`. Studio hiển thị viewport, crop, DPR và zoom. Cặp ở chế độ tham chiếu trước khi xác nhận trạng thái và tính sai khác sau khi lưu cặp. Lượt đầu harness bỏ qua bước lưu cặp rồi đã chạy lại qua luồng thật. [QA trình duyệt](../../../qa/artifacts/capture-visual-handoff/final/browser.json) · [Ảnh Studio](../../../qa/artifacts/capture-visual-handoff/final/studio-captions.png)
- MCP stdio đọc hai ZIP mới và Capture Pack Careers trước cập nhật. Giữ byte PNG, đoạn brief, readiness và loại bằng chứng. `get_browser_review_plan` trả điều kiện chụp và hai lượt cuộn. Ca sai capture ID trong projection bị từ chối. Hồi quy MCP 6 nhóm, Capture Pack 15 nhóm và Static Comparison 5 nhóm đạt. [MCP fixture](../../../qa/artifacts/capture-visual-handoff/final/mcp.json) · [MCP regression](../../../qa/artifacts/capture-visual-handoff/mcp-regression/protocol.json) · [Capture Pack](../../../qa/artifacts/capture-visual-handoff/capture-pack-regression.json) · [Static Comparison](../../../qa/artifacts/capture-visual-handoff/static-regression/static-comparison-report.json)
- Helper Playwright thật dùng wheel qua các tiêu đề của Careers ở 1440 × 900. Thu 10 checkpoint trên nguồn và 12 trên local. Mỗi trang đi qua cùng vị trí theo hai chiều trong trang đó. [Phân tích desktop và mốc](../../../qa/artifacts/golden-owl-careers/build-review/continuation/desktop-review.md) · [Cách yêu cầu agent thực hiện](../../../mcp-server/README.md#phân-tích-chuyển-động)
- MCP và hướng dẫn agent ưu tiên công cụ trình duyệt sẵn có. Khi cần bật hoặc cài Playwright, agent xin phép một lần hoặc dùng quyền đã cấp. Trong lúc chờ, agent tiếp tục với capture và Observation Pack. Kiểm stdio xác nhận hướng dẫn xuất hiện khi kết nối và trong `get_browser_review_plan`. [Kết quả](../../../qa/artifacts/capture-visual-handoff/browser-availability/mcp.json)
