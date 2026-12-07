# GOLDEN-OWL-CAREERS-HANDOFF — Tài liệu bàn giao route Careers

## W0–W2

- Phạm vi chủ task Codex ngày 2026-12-02. URL công khai `/careers`, ba viewport, trạng thái menu, cookie, anchor việc làm và Job alert. Allowlist gồm bằng chứng trong `qa/artifacts/golden-owl-careers/` và nhật ký workflow. Dùng SDD 16 v0.2 cho đo chuyển động và SDD 18 v0.3 cho phạm vi gói bàn giao. Phụ thuộc REBUILD-LENS-MCP và MCP-LAYER-MOTION đã PASS kỹ thuật.
- Điều kiện nhận là gói ZIP mở được, có brief, ảnh trình duyệt thật, CSS đo theo viewport và trạng thái đã thực hiện. Capture Pack kiểm SHA-256 qua MCP cùng ID. Observation Pack đọc đúng session và checkpoint. `resumeStage` W4 khi đủ bằng chứng để xác minh gói.

## W3–W7

- Chrome 158.0.8127.88 thu ảnh tại 1.440 × 900, 768 × 1.024 và 390 × 844, DPR 1. Lượt đầu chụp trước khi banner cookie hết thời gian xuất hiện. Giữ ảnh đó ngoài ZIP và chụp lại baseline sau khi banner hiện và đã chọn từ chối. Ghi riêng ảnh banner, menu và Job alert. [Số đo](../../../qa/artifacts/golden-owl-careers/measurements.json)
- W6 Capture Pack headless gặp giới hạn `activeTab`. Chuyển sang mở Side Panel qua toolbar Chrome với quyền chụp đúng cơ chế. Xuất được hero có PNG đủ vùng, status `changed` vì DOM mutation. Brief và PNG khớp đầy đủ qua MCP. PageAnalysis desktop/mobile có coverage `partial`. Observation header có 8 mốc và bốn vị trí lặp hai chiều, tỷ lệ dịch chuyển dọc 0. Các checkpoint không có PNG. [Kết quả MCP](../../../qa/artifacts/golden-owl-careers/rebuild-lens/mcp-evidence.json)
- W5/W7 rà nội dung brief theo ảnh và số liệu. Kiểm 33 entry và CRC, SHA-256 từng tệp, PNG đúng kích thước ở ba viewport, và hai ZIP Rebuild Lens bên trong. Luồng form dừng tại trạng thái mở.

## W8–W9

PASS trong phạm vi khảo sát và bàn giao. [Brief](../../../qa/artifacts/golden-owl-careers/00-START-HERE.md) · [Gói ZIP](../../../qa/artifacts/golden-owl-careers/Golden-Owl-Careers-Handoff.zip). Bản dựng do agent nhận gói thực hiện.
