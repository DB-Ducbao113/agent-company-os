# COMPONENT-TYPOGRAPHY-REFERENCES

| Mục | Giá trị |
| --- | --- |
| Trạng thái | PASS kỹ thuật, W9 |
| Phụ thuộc | [Hướng dẫn bàn giao theo component](COMPONENT-REBUILD-HANDOFF.md) đã PASS. SDD 07 sở hữu tài nguyên font, SDD 09 sở hữu brief và SDD 12 sở hữu QA. |
| Phạm vi | Đọc typography Teak và LocalCan theo vai trò chữ. Ghi hai kiểu sử dụng cùng cách xác minh face render và cách ngắt dòng. Bổ sung chỉ dẫn ngắn vào Capture Pack và MCP. |
| Allowlist | `docs/workflow/{COMPONENT-REBUILD,COMPONENT-TYPOGRAPHY-REFERENCES}.md`, hồ sơ task/board/log, `extension/capture-pack.js`, `mcp-server/{server.py,README.md}`, `qa/test_rebuild_visual_handoff.py` và bằng chứng của task. |
| Kiểm tra | Playwright mở hai trang nguồn ở desktop và mobile. Đo CSS, rect chữ và font render qua Chrome DevTools Protocol. QA export qua Chromium và MCP stdio với gói mới và gói cũ. |
| Tiêu chí | Mỗi ví dụ chỉ ra vai trò chữ, lựa chọn tạo ra khác biệt, cách ngắt dòng responsive và số đo hỗ trợ. Brief/plan nói rõ cách phân biệt khai báo CSS và font render, gồm fallback, biến thể và bằng chứng cho font thay thế. |
| resumeStage | W9 |

W3–W7. Dùng Chrome 158 qua Playwright trên hai trang ở 1440 và 390 CSS px, DPR 1. Ghi CSS, rect, face thực tế qua DevTools và ảnh. Mẫu bổ sung đo các heading sau khi font sẵn sàng ở hai chế độ chuyển động. [Thư viện typography](../COMPONENT-TYPOGRAPHY-REFERENCES.md)

W8–W9. PASS cho nội dung bàn giao typography. Chromium kiểm hai gói xuất mới và Studio. MCP stdio với SDK ghim đọc hai gói mới, một gói cũ và xác nhận hướng dẫn vai trò, face render và fallback. [Chromium](../../../qa/artifacts/component-typography-references/handoff/browser.json) · [MCP](../../../qa/artifacts/component-typography-references/handoff/mcp.json)
