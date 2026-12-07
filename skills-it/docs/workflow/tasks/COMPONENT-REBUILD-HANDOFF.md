# COMPONENT-REBUILD-HANDOFF

| Mục | Giá trị |
| --- | --- |
| Trạng thái | PASS kỹ thuật, W9 |
| Phụ thuộc | SDD 09, 12, 13. Capture Visual Handoff đã PASS kỹ thuật. Dùng bằng chứng Home/Careers làm ví dụ. |
| Phạm vi | Ghi nguyên tắc dùng skill theo component. Đưa cách đối chiếu chữ, bố cục, hiệu ứng và trạng thái vào brief Capture Pack và kế hoạch trình duyệt MCP. |
| Allowlist | `AGENTS.md`, `docs/workflow/COMPONENT-REBUILD.md`, hồ sơ task/board/log, `docs/sdd/09-ai-handoff.md`, `extension/capture-pack.js`, `mcp-server/{server.py,README.md}`, `qa/test_rebuild_visual_handoff.py` và bằng chứng của task. |
| Kiểm tra | Export qua Chrome thật, kiểm mục mới trong brief và giao thức MCP stdio bằng pack mới và cũ. Kiểm lại ảnh, điều kiện ghép và báo cáo Studio. |
| Tiêu chí | Agent thấy hướng dẫn đối chiếu chữ, bố cục và hiệu ứng, cách chọn trạng thái phù hợp, đầu vào, kết quả nhìn thấy và bằng chứng cần ghi. Capture cũ vẫn cung cấp kế hoạch MCP. Preview offline, hash ảnh và điều kiện so khớp giữ đúng hợp đồng hiện hành. |
| resumeStage | W9 để dùng thử bộ trạng thái component trong CaptureGroup |

W3–W5. Bổ sung phần **Component states and layout** trong brief và `componentStatePlan.visualChecks` trong MCP. Ghi riêng mục chữ, bố cục và hiệu ứng. Cả brief và MCP yêu cầu ghi thao tác, trạng thái, focus, viewport và ảnh theo phạm vi quan sát.

W6–W7. Lượt MCP đầu dùng SDK 2.x của Python hệ thống và không khởi động được. Đã chạy lại bằng môi trường dự án chứa SDK 1.30. Chromium 158 xuất được hai pack và Studio so được cặp. MCP stdio đọc hai pack mới và một pack cũ, xác minh byte PNG và trả hướng dẫn component. Hồi quy MCP sáu nhóm đạt. [Chrome](../../../qa/artifacts/component-rebuild-handoff/final/browser.json) · [MCP](../../../qa/artifacts/component-rebuild-handoff/final/mcp.json) · [Hồi quy](../../../qa/artifacts/component-rebuild-handoff/mcp-regression/protocol.json)

W8–W9. PASS cho lượt bàn giao hướng dẫn. Bước sau trong [quy trình component](../COMPONENT-REBUILD.md) là dùng CaptureGroup hiện có để thử độ phủ một component nhiều trạng thái.
