# SCENE-MOTION-RECOGNITION

| Mục | Giá trị |
| --- | --- |
| Trạng thái | W8 PASS kỹ thuật và W9 bàn giao, kế thừa mẫu [Threadworks đã được người dùng duyệt](FASTENER-MOTION-STUDY.md). |
| Phụ thuộc | SDD 17, hợp đồng Observation Pack, `scrollGeometry` và kế hoạch review Playwright. |
| Phạm vi | Bàn giao cách nhận diện cảnh canvas phủ viewport và phân tích đổi hướng, di chuyển, tách chi tiết, lớp tiêu đề và tương tác kéo. |
| Allowlist | Brief Capture Pack và Observation Pack, hướng dẫn dùng chung của extension, `mcp-server/observations.py`, `mcp-server/server.py`, các test liên quan và tài liệu. |
| Kiểm tra | Capture, Observation và MCP stdio. Thử canvas phủ viewport, canvas trong ô, thiếu mốc ổn định và target khác canvas. Không suy ra 3D từ hình học. |
| Điều kiện đạt | Gói xuất có mẫu review khi có dấu hiệu phù hợp. MCP cung cấp hướng dẫn có cấu trúc và đo vị trí canvas từ mốc ghép khi có đủ dữ liệu. |
| Bằng chứng | [Chrome](../../../qa/artifacts/scene-motion-recognition/browser.json) · [MCP stdio](../../../qa/artifacts/scene-motion-recognition/mcp.json). Bảy mốc hình học, ba ảnh và bốn vị trí ghép. |
| resumeStage | W9 |
