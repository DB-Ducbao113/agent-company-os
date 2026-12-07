# AGENT-COMPANY-SDD-ALIGN-001 — Đồng bộ BA và role routing với Spec Kit SDD

| Trường | Giá trị |
|---|---|
| Owner | Copilot |
| Milestone | WF-01 — tài liệu và quy trình skill |
| Status / currentStage | PASS / W9 |
| Spec Kit / SDD source | Spec Kit 1.3.2 / Copilot; constitution v1.0.0; [feature spec](../../../specs/002-agent-company-os-speckit-sdd/spec.md), [plan](../../../specs/002-agent-company-os-speckit-sdd/plan.md), [tasks](../../../specs/002-agent-company-os-speckit-sdd/tasks.md) |
| Phụ thuộc | `AGENT-COMPANY-OS-MERGE-001` PASS; `DEV-ORCHESTRATOR-SDD-001` PASS |
| Role chain / skipped roles | Orchestrator → BA; không cần architect, developer, QA runtime hoặc release cho thay đổi docs |
| Approval checkpoints | Không; user đã chọn phạm vi local Skills IT |
| blockedAtStage | Không |
| Resume stage / nextAction | Hoàn tất; behavior benchmark/fresh-session suite chưa chạy và chỉ là việc riêng nếu được yêu cầu |
| Bug liên quan | Không |

## 1. W0–W1: Bài toán và review

- Hành vi mong muốn: Agent Company OS integration trong Skills IT phải nhất quán với yêu cầu Spec Kit SDD bắt buộc theo từng stage.
- Hiện trạng xác nhận: orchestrator/constitution/WF-01 yêu cầu Spec Kit; BA skill vẫn dẫn SDD chung làm đầu ra chính. Role chain và routing matrix chưa nêu rõ ownership/readiness của Spec Kit.
- Scope: BA skill/evals, role chain, routing matrix, task card, task board và execution log.
- Ngoài phạm vi: upstream Agent Company OS, runtime, license/source re-import, publish/release.
- Quyết định người dùng: chỉ sửa nội dung tích hợp local; giữ WF-01 làm workflow canonical.

## 2. W2: Phạm vi và cách làm

- Allowlist: `skills/business-analyst/SKILL.md`, `skills/business-analyst/evals/evals.json`, `docs/workflow/ROLE-CHAIN.md`, `docs/workflow/ROUTING-MATRIX.md`, task card/board/log và feature artifacts.
- Dependencies: Spec Kit setup và constitution đã PASS; WF-01 và upstream mapping task đã PASS.
- Coverage: FR-001–FR-006 và SC-001–SC-004 trong feature spec.
- Approval: không cần user duyệt các bước kỹ thuật; không thực hiện hành động upstream/release.
- SDD stage ledger:

| Stage | Artifact | Owner/reviewer | Dependency | Status / exit criteria | Next action |
|---|---|---|---|---|---|
| Specify | `specs/002-agent-company-os-speckit-sdd/spec.md`, checklist 16/16 | Copilot | Spec Kit setup + constitution | PASS — local scope, acceptance và no-upstream boundary rõ | Clarify |
| Clarify | Spec và user scope choice | Copilot | Specify | PASS — không còn mơ hồ trọng yếu | Plan |
| Plan | `plan.md`, `research.md`, `data-model.md`, `quickstart.md` | Copilot | Clarify | PASS — docs/evals scope, WF-01 canonical, no upstream edits | Tasks |
| Tasks | `tasks.md` T001–T007 | Copilot | Plan | PASS — source audit trước edit, hai story tuần tự, static validation | Analyze |
| Analyze | Cross-artifact consistency review | Copilot | Tasks | PASS — FR-001–FR-006 và SC-001–SC-004 có coverage; 3 gaps trực tiếp, không có constitution conflict | Implement |
| Implement | BA, eval, routing docs, records | Copilot | Analyze PASS | PASS — BA contract/evals và role routing đã đồng bộ; không sửa upstream | Converge |
| Converge | Final source đối chiếu spec/plan/tasks | Copilot | Implement | PASS — FR-001–FR-006, SC-001–SC-004 và T001–T007 đạt; no remaining artifact gaps | W9 handoff |

## 3. Acceptance và check plan

| Check ID | Nguồn | Expected | Bằng chứng | Kết quả |
|---|---|---|---|---|
| ACOS-SDD-C01 | FR-001, FR-002, SC-001 | BA contract dùng Spec Kit artifacts; không có generic fallback | Docs review | PASS |
| ACOS-SDD-C02 | FR-003, FR-004, SC-002 | Role chain/routing nêu ownership/readiness; WF-01 duy nhất | Docs review | PASS |
| ACOS-SDD-C03 | FR-005, SC-003, SC-004 | BA eval JSON hợp lệ, ID duy nhất, cases cover Spec Kit + no fallback | JSON/static review | PASS — 4 cases, 4 unique IDs |
| ACOS-SDD-C04 | FR-006 | Thay đổi chỉ trong local allowlist; upstream untouched | Diff/inventory review | PASS — local source only |

## 4. W3–W7: Nhật ký thực thi

| Thời điểm | Stage | Fingerprint | Thao tác / kết quả | Bug / bước quay |
|---|---|---|---|---|
| 2026-12-07 | W0–W2 | SDD artifacts under `specs/002-agent-company-os-speckit-sdd/` | Spec Kit Specify, Clarify, Plan, Tasks and Analyze complete; identified BA template, role ownership, and readiness-routing gaps | Không có; chuyển W3 |
| 2026-12-07 | W3–W7 | [Final manifest](AGENT-COMPANY-SDD-ALIGN-001.after.sha256) | Updated BA contract/evals and role-chain/routing guidance; JSON, 4 unique case IDs, required no-fallback coverage, scoped Markdown links, policy consistency, and `git diff --check` PASS | Không có; chuyển W8/W9 |

## 5. Clean

- Clean PASS — rà scope và source cuối; không phát sinh file tạm hoặc thay đổi upstream/runtime.

## 6. W8: Kết quả

| Hạng mục | Kết quả và bằng chứng |
|---|---|
| DOCUMENT_REVIEWED | PASS — BA, role-chain, routing và Spec Kit policy đã review |
| IMPLEMENTED | PASS — local BA contract/evals và role routing; không sửa upstream |
| CHECK_PASS | PASS — ACOS-SDD-C01…C04; 4 eval cases/4 IDs; JSON, links và policy consistency |
| CLEAN_PASS | PASS — source scope reviewed; `git diff --check` PASS |
| BROWSER_VERIFIED | NOT_APPLICABLE — documentation/evaluation only |
| USER_ACCEPTED | Phạm vi local Skills IT đã được user chọn; không đánh đồng với product acceptance |
| Fingerprint cuối | 11 feature/source files: [SHA-256 manifest](AGENT-COMPANY-SDD-ALIGN-001.after.sha256); task card/board/log/manifest excluded |
| Bug | Không có |
| Giới hạn | Behavior benchmark/fresh-session suite NOT_RUN; không có compatible runner trong repository |
| Task status | PASS / W9 — local role/policy alignment; không hàm ý upstream change hoặc product acceptance |

## 7. W9: Handoff

- Task tiếp theo: không có trong phạm vi; behavior benchmark/fresh-session là việc riêng nếu được yêu cầu.
- Artifact phải giữ: active Spec Kit feature source, BA contract/evals, role-chain/routing guidance và task evidence.
- Upstream Agent Company OS và runtime không bị sửa.
