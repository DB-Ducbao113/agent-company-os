# IT-SKILLS-BRAND-RENAME-002 — đồng bộ tên folder ngoài và branding Skills IT

| Trường | Giá trị |
|---|---|
| Owner | Copilot |
| Milestone | Workspace organization |
| Status / currentStage | BLOCKED / W5 |
| SDD nguồn | `docs/sdd/01-product-and-success-criteria.md`; `docs/sdd/03-architecture-and-permissions.md` |
| Phụ thuộc | IT-SKILLS-RENAME-001 PASS |
| blockedAtStage | W5 — Windows reports the outer workspace folder is in use |
| Resume stage / nextAction | W5 — close the current workspace session/any process holding `E:\Extension REA FE`; reopen from `E:\` and retry rename to `E:\Automation-AI-Skills`, then recheck |
| Bug liên quan | Không |

## 1. W0–W1: Bài toán và review

- Hành vi mong muốn: folder cha `E:\Extension REA FE` thành `E:\Automation-AI-Skills`; bộ IT bên trong giữ tên `skills-it`; thương hiệu hiển thị hiện tại `Rebuild Lens` đổi thành `Skills IT`.
- Ranh giới: đổi tên hiển thị trong manifest, giao diện extension, nội dung xuất cho người dùng và tài liệu sản phẩm hiện hành. Giữ nguyên MCP tool namespace `rebuild_lens`, package/import names, storage/DB keys, schema, skill folder names, task IDs và evidence lịch sử.
- Review: root `AGENTS.md`, `skills-it/AGENTS.md`, WF-01, task board/log, SDD 01/03 và tất cả chuỗi branding trong extension UI/README đã được rà.
- Rủi ro: thư mục extension unpacked không có manifest `key`; đổi đường dẫn có thể khiến Chrome cấp extension ID mới và dữ liệu cục bộ gắn ID cũ không hiện ở bản mới. Người dùng chấp nhận rủi ro path/ID/data và muốn tiếp tục.
- Artifact M3 Xưởng Mực đang không có ở đường dẫn task cũ; không thuộc scope khôi phục.

## 2. W2: Phạm vi và cách làm

- Allowlist: `manifest.json`; UI/copy/export trong `extension/`; display name/help/error strings and current README in `mcp-server/`; `README_VI.md`, `INSTALL_LOCAL.md`, SDD 01/03/index, workflow title/current board; root `AGENTS.md`; `mcp-server/.venv/Scripts/activate*`; task card/log and `IT-SKILLS-BRAND-RENAME-002.sha256`; rename workspace root cuối cùng.
- Ngoài phạm vi: thay MCP tool/API names, Python package names/imports, storage keys, schema, skill IDs/folder names, historical task IDs/evidence, feature behavior hoặc extension permissions.
- Checks: JSON manifest parse; `node --check` cho JS đã sửa; Python compile/import MCP; rà không còn brand cũ trong user-visible extension/MCP surfaces/current product docs; link check current docs; old root absent/new root present; expected source tree retained.
- Clean: giữ mọi file ngoài allowlist và không xóa dữ liệu; không tạo Chrome key hoặc migration trái scope.
- Điều kiện dừng: nếu `E:\Automation-AI-Skills` đã tồn tại hoặc path move tác động folder ngoài `E:\Extension REA FE`, dừng không ghi đè.
- Checkpoint/khôi phục: workspace không có Git metadata; manifest SHA-256 cho nguồn đã sửa; rename parent là thao tác cuối sau khi checks đạt.

## 3. W3–W7: Nhật ký thực thi

| Thời điểm | Stage | Fingerprint nguồn | Thao tác / kết quả | Bug và bước quay về |
|---|---|---|---|---|
| 2026-12-07 | W0–W2 | WF-01; SDD 01/03; inventory branding | Người dùng chọn outer `Automation-AI-Skills`, inner brand `Skills IT`, public-brand-only; xác nhận chấp nhận rủi ro extension ID/local data | Không có |
| 2026-12-07 | W3–W4 | `IT-SKILLS-BRAND-RENAME-002.sha256` | Đổi branding hiển thị/tài liệu, cập nhật venv activation paths; technical IDs/history giữ nguyên; outer rename còn chờ | Không có |
| 2026-12-07 | W5 | Old root/new destination path checks | `Move-Item` failed because the folder is in use. Verified old root and source still exist; new destination was not created. No partial move. | BLOCKED; resume W5 after releasing the handle |
| 2026-12-07 | W5 retry | Same path checks | Retried after user requested release-and-retry; Windows returned the same in-use error. Old root still exists and new destination remains absent. | BLOCKED; likely requires current workspace session to close |

## 4. Clean 1 / Clean 2

- Review diff/inventory và phạm vi: branding/UI/docs/path scripts trong allowlist; không sửa behavior, identifiers hoặc data.
- Dữ liệu/evidence phải giữ: extension source, QA artifacts hiện có, skill folders, MCP namespace, DB/storage keys và historical task records.
- Kết quả clean: branding/doc/path-script changes reviewed; root move is blocked by an external file handle. No partial move occurred.

## 5. Acceptance và kết quả

| Check ID | Expected | Kết quả |
|---|---|---|
| BRAND-C01 | Manifest display name/action title dùng Skills IT; JSON hợp lệ | PASS |
| BRAND-C02 | Popup, Studio, messages, generated exports và MCP user-facing copy dùng Skills IT | PASS — không còn `Rebuild Lens` trong extension/MCP display surfaces |
| BRAND-C03 | README, install guide, SDD product identity và workflow title dùng Skills IT; lịch sử giữ nguyên | PASS |
| BRAND-C04 | MCP namespace, package/import names và storage/schema identifiers không đổi | PASS — `rebuild_lens`, `RebuildLens` storage locations và DB keys được giữ |
| BRAND-C05 | JS syntax, changed HTML/Python parse, manifest JSON và MCP import đạt | PASS |
| BRAND-C06 | Updated product/MCP local links resolve | PASS; 3 SDD links tới QA files không có được ghi riêng là NOT_VERIFIED |
| BRAND-C07 | Three existing SDD links to `qa/test_integration.mjs` and `qa/artifacts/integration-report.json` resolve | NOT_VERIFIED — referenced QA files absent; not removed by this task |
| BRAND-C08 | Outer folder thành `E:\Automation-AI-Skills`, inner `skills-it` và source tree còn | BLOCKED — Windows says source folder is in use; old root remains and destination is absent |

- DOCUMENT_REVIEWED: PASS — scope và rủi ro path đã được rà, người dùng đã chấp nhận.
- IMPLEMENTED: Partial — branding/docs/path scripts updated; parent rename could not run because the workspace is locked.
- CHECK_PASS: BRAND-C01…06 PASS; BRAND-C07 NOT_VERIFIED because three referenced QA files are absent; BRAND-C08 BLOCKED.
- CLEAN_PASS: PASS for reviewed branding/doc changes; outer rename remains blocked.
- BROWSER_VERIFIED: NOT_VERIFIED — no Chrome profile reload was run; user was warned about possible extension ID/data change.
- USER_ACCEPTED: Scope/rủi ro rename được người dùng xác nhận; chưa nghiệm thu kết quả.
- Fingerprint: `docs/workflow/IT-SKILLS-BRAND-RENAME-002.sha256`; task receipts/board/log excluded.
- Task status: BLOCKED — do not claim outer rename is complete.

## 6. W9: Handoff

- Task tiếp theo: close the current Copilot/workspace session or other process holding the root; reopen from `E:\` and resume W5.
- Artifact phải giữ: technical identifiers, source, QA evidence và lịch sử.
- Resume: W5; parent rename pending. Chrome reinstall/reload và local-data recovery chưa thực hiện.
