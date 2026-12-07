# DEV-ORCHESTRATOR-SPECKIT-001 — Điều phối SDD theo giai đoạn và tiếp tục tới hoàn tất

| Trường | Giá trị |
|---|---|
| Owner | Copilot |
| Milestone | WF-01 — tài liệu và quy trình skill |
| Status / currentStage | PASS / W9 |
| SDD nguồn | Không áp dụng tại thời điểm policy change; follow-up SDD hiện được ghi tại [DEV-ORCHESTRATOR-SDD-001](DEV-ORCHESTRATOR-SDD-001.md) |
| Phụ thuộc | DEV-ORCHESTRATOR-RESUME-001 PASS; AGENT-COMPANY-OS-MERGE-001 PASS |
| Role chain / skipped roles | dev-orchestrator; không cần BA/architect để sửa contract sản phẩm |
| Approval checkpoints | Không — user đã chốt yêu cầu điều phối |
| blockedAtStage | Không |
| Resume stage / nextAction | Policy task remains PASS; setup is complete. Follow-up Spec Kit SDD and convergence are tracked separately; behavior benchmark/fresh-session suite remains not run. |
| Bug liên quan | Không |

## 1. W0–W1: Bài toán và review

- Hành vi cần có: Spec Kit SDD bắt buộc cho feature/implementation. Nếu repo chưa khởi tạo, mở `SPECKIT_SETUP` và chặn feature implementation tới khi setup/constitution đạt; không fallback sang SDD chung.
- User yêu cầu ưu tiên orchestration; tiến hành các bước tự chủ theo quyền, không hỏi PASS ở từng technical stage.
- Hiện trạng trước cập nhật: WF-01 đã có W0–W9, role routing, dispatch packet và recovery sequence; chưa có yêu cầu bắt buộc dùng Spec Kit, review từng stage hoặc bootstrap khi tooling thiếu.
- Nguồn chuẩn: project instructions, [GitHub Spec Kit](https://github.com/github/spec-kit), [official existing-project guide](https://github.github.io/spec-kit/how-to/existing-projects.html), WF-01, task board/log/card và source/evidence.
- User clarification: “không phải nếu dùng mà phải dùng” — Spec Kit SDD là bắt buộc, không phụ thuộc việc repo đã có sẵn hay chưa.
- Discovery tại thời điểm policy task: `.specify/` không có; workspace chưa có Git metadata. Official existing-project guide yêu cầu reviewable baseline trước `specify init --force` vì có thể replace managed files. Đã tạo [`SPECKIT-SETUP-001`](SPECKIT-SETUP-001.md); setup card sau đó được resume khi user cho phép baseline/init.
- Dừng hỏi user chỉ tại quyết định sản phẩm/kiến trúc có ảnh hưởng lớn, thay scope, hướng visual cần duyệt, product acceptance hoặc hành động irreversible/release. Blocker một nhánh không được làm mất task graph, evidence hoặc việc độc lập.

## 2. W2: Phạm vi và cách làm

- Allowlist: `skills/dev-orchestrator/SKILL.md`, `skills/dev-orchestrator/evals/evals.json`, `docs/workflow/README.md`, `docs/workflow/_TASK_TEMPLATE.md`, `AGENTS.md`, task card, task board và execution log.
- Ngoài phạm vi task policy: cài Spec Kit; việc đó được tách thành prerequisite card vì cần baseline/authorization. Không thêm runtime automation/agent tools hoặc buộc user duyệt technical stages.
- Quy tắc: Spec Kit stages chính thức là bắt buộc; WF-01 giữ task status/bugs/checks/clean/approval/handoff và không thay thế Spec Kit. Mỗi stage chạy riêng, review output trước khi gọi stage tiếp.
- Trước W3 implementation: Spec Kit setup/constitution và feature specify/clarify/plan/tasks/analyze cần thiết đạt; requirement/acceptance, contract/dependencies, owners/checks/resume rõ. Nếu chưa đạt, `WAITING_DEPENDENCY`; không fallback sang SDD chung.
- Tiến hành tới hết phần được ủy quyền. Nếu có approval/tool/environment blocker, ghi blockedAtStage, resumeStage, owner, điều kiện gỡ và nextAction; tiếp tục nhánh độc lập. Nếu không còn việc độc lập, bàn giao chính xác điểm cần user quyết định hoặc điều kiện phục hồi, không kết thúc bằng thông báo chung chung.
- Checkpoint trước sửa: SHA-256 baseline 5 source files tại `DEV-ORCHESTRATOR-SPECKIT-001.before.sha256`; task/status receipts không nằm trong source fingerprint.

## 3. Acceptance và check plan

| Check ID | Thiết lập, thao tác/lệnh | Expected độc lập | Lớp bằng chứng | Kết quả |
|---|---|---|---|---|
| SPECKIT-ORCH-C01 | Review mandatory Spec Kit policy | Spec Kit required, official source and stage-by-stage review specified | Docs review | PASS — policy unconditional; `SPECKIT_SETUP` required if absent |
| SPECKIT-ORCH-C02 | Review phase/readiness contract | Constitution/feature SDD stages, artifacts, owner/status/dependency and readiness explicit | Docs review | PASS — no implementation before Spec Kit gates; WF-01 remains orchestration layer |
| SPECKIT-ORCH-C03 | Review missing-tool behavior | No generic SDD fallback; setup blocker and authorization path are explicit | Docs review | PASS — setup card created; repo lacks `.specify` and Git baseline |
| SPECKIT-ORCH-C04 | Parse and review orchestrator evals | Cases cover existing Spec Kit, mandatory setup, interruption/blocker and completion; JSON/name/IDs valid | JSON/eval definition | PASS — 12 evals/49 expectations, unique IDs, JSON valid |
| SPECKIT-ORCH-C05 | Validate source links/frontmatter and final fingerprints | Local links resolve in changed files; hashes match final allowlist; no runtime changes | Docs/inventory | PASS — 5/5 final SHA-256 khớp; changed links đạt; docs-only |

## 4. W3–W7: Nhật ký thực thi

| Thời điểm | Stage | Fingerprint nguồn | Thao tác / kết quả | Bug và bước quay về |
|---|---|---|---|---|
| Tiếp phiên hiện tại | W0–W2 | Baseline SHA-256 năm source files; official Spec Kit docs | User bắt buộc dùng Spec Kit; rà nguồn official và phát hiện repo chưa có `.specify`/Git baseline | Mở prerequisite [`SPECKIT-SETUP-001`](SPECKIT-SETUP-001.md); cần user chốt baseline/setup |
| Tiếp phiên hiện tại | W3 | Baseline manifest `DEV-ORCHESTRATOR-SPECKIT-001.before.sha256` | Đổi policy sang Spec Kit bắt buộc; cập nhật chính thức stages, review từng output, bootstrap gate, WF-01, task template, AGENTS và evals | Không có |
| Tiếp phiên hiện tại | W4 | Final manifest `DEV-ORCHESTRATOR-SPECKIT-001.after.sha256` | Review unconditional policy/setup blocker; parse JSON, kiểm links và eval coverage | Không có |
| Tiếp phiên hiện tại | W5 | 5 source files trong allowlist | Docs-only inventory; không phát sinh temp/secret/runtime change | Clean PASS |
| Tiếp phiên hiện tại | W7 | Final manifest `DEV-ORCHESTRATOR-SPECKIT-001.after.sha256` | Recheck 5/5 hashes, 12 evals/49 expectations, links trong changed docs đạt | Policy PASS; actual Spec Kit bootstrap tracked separately as BLOCKED |
| 2026-12-07 | W9 | `SPECKIT-SETUP-001` và `DEV-ORCHESTRATOR-SDD-001` | Spec Kit setup/constitution đã hoàn tất; feature SDD follow-up đang chạy theo stage | Không thay đổi kết quả PASS lịch sử; xem task card follow-up |

## 5. Clean

- Inventory/scope: PASS — 5 source files baseline; task card/board/log/manifest excluded khỏi fingerprint.
- Debug/format/duplication: docs/evals; không có debug/code cleanup áp dụng.
- Temporary/sensitive/resource cleanup: không phát sinh temp, secret hoặc runtime resource.
- Evidence giữ lại: before/after SHA-256 manifests và task/eval records.
- Recheck cần chạy: 5 source hashes, eval JSON/IDs, local links; đã chạy W7.
- Kết quả: Clean PASS.

## 6. W8: Kết quả

| Hạng mục | Kết quả và bằng chứng |
|---|---|
| DOCUMENT_REVIEWED | PASS — dispatcher, WF-01, task template và repo guidance |
| IMPLEMENTED | PASS — stage-driven SDD orchestration and continuity contract |
| CHECK_PASS | PASS — SPECKIT-ORCH-C01…C05 |
| CLEAN_PASS | PASS — allowlist + no runtime/temp changes |
| BROWSER_VERIFIED | NOT_APPLICABLE — tài liệu/quy trình |
| USER_ACCEPTED | Requirement/approval behavior đã do user chỉ định; không phải product acceptance |
| Fingerprint cuối | 5 source files: [DEV-ORCHESTRATOR-SPECKIT-001.after.sha256](DEV-ORCHESTRATOR-SPECKIT-001.after.sha256); task card/board/log/manifest excluded |
| Bug | Chưa có |
| Giới hạn | Spec Kit setup/constitution hoàn tất ở task riêng; behavior benchmark/fresh-session suite chưa chạy. |
| Task status | PASS / W9 — policy/eval definitions đạt; setup/feature SDD status được theo dõi trong task cards riêng |

## 7. W9: Handoff

- Task tiếp theo: theo dõi [`DEV-ORCHESTRATOR-SDD-001`](DEV-ORCHESTRATOR-SDD-001.md) tới Converge; setup card [`SPECKIT-SETUP-001`](SPECKIT-SETUP-001.md) đã PASS/W9.
- Nếu chưa PASS: tiếp tục từ `resumeStage`; giữ task graph/evidence và không cài công cụ ngoài scope.
- Handoff cuối phải báo rõ stages hoàn thành, artifacts/checks, blocker còn lại và nextAction có thể thực hiện.
