# AGENT-COMPANY-AUTONOMY-001 — Tự điều phối qua technical gates

| Trường | Giá trị |
|---|---|
| Owner | Copilot |
| Milestone | WF-01 — tài liệu/evaluation của orchestrator |
| Status / currentStage | PASS / W9 |
| Spec Kit / SDD source | Spec Kit 1.3.2 / Copilot; constitution v1.0.0; [spec](../../../specs/003-autonomous-gate-progression/spec.md), [plan](../../../specs/003-autonomous-gate-progression/plan.md), [tasks](../../../specs/003-autonomous-gate-progression/tasks.md) |
| Phụ thuộc | `AGENT-COMPANY-SDD-ALIGN-001` PASS; `DEV-ORCHESTRATOR-SDD-001` PASS |
| Role chain / skipped roles | Orchestrator owner; không cần specialist implementation role cho policy/eval docs |
| Approval checkpoints | Không cho thay đổi này; policy hiện hành về product decision, visual direction, user acceptance và release được giữ |
| blockedAtStage | Không |
| Resume stage / nextAction | Hoàn tất trong scope; behavior benchmark/fresh-session suite chưa chạy và chỉ là việc riêng nếu được yêu cầu |
| Bug liên quan | Không |

## 1. W0–W1: Bài toán và review

- Hành vi mong muốn: sau khi người dùng giao task, orchestrator tự đánh giá evidence, qua gate kỹ thuật đạt, giao owner sửa gap kỹ thuật, tiếp tục nhánh độc lập và hoàn tất handoff mà không hỏi duyệt từng bước.
- Hiện trạng xác nhận: policy đã nói không cần user PASS từng phase và phải tiếp tục việc được giao; evals không có scenario rõ ràng cho stage đều PASS nhưng không hỏi user tiếp tục. Cần làm rõ default auto-advance và eval behavior.
- User checkpoints giữ nguyên: quyết định sản phẩm/kiến trúc có ảnh hưởng lớn, visual direction đáng kể, user-owned acceptance, và authorization cho hành động ngoài scope/quyền.
- Scope: `skills/dev-orchestrator/SKILL.md`, `skills/dev-orchestrator/evals/evals.json`, WF-01 README, role chain, routing matrix, task board/log/card, và feature artifacts.
- Ngoài phạm vi: upstream Agent Company OS, runtime/agent platform, publish/release, thay đổi policy các checkpoint hợp lệ.

## 2. W2: Phạm vi và cách làm

- Allowlist: orchestrator skill/evals; `docs/workflow/README.md`, `ROLE-CHAIN.md`, `ROUTING-MATRIX.md`, task card/board/log và `specs/003-autonomous-gate-progression/`.
- SDD coverage: FR-001–FR-007; SC-001–SC-004.
- SDD stage ledger:

| Stage | Artifact | Owner/reviewer | Dependency | Status / exit criteria | Next action |
|---|---|---|---|---|---|
| Specify | `spec.md`, checklist 16/16 | Copilot | Spec Kit setup + constitution | PASS — autonomous technical progress; real user checkpoints retained | Clarify |
| Clarify | Spec and established user policy | Copilot | Specify | PASS — no critical ambiguity; checkpoints already defined | Plan |
| Plan | `plan.md`, `research.md`, `data-model.md`, `quickstart.md` | Copilot | Clarify | PASS — local policy/evals, no runtime/upstream edits | Tasks |
| Tasks | `tasks.md` T001–T007 | Copilot | Plan | PASS — P1 auto-advance, recovery, checkpoint scope, static validation | Analyze |
| Analyze | Cross-artifact consistency review | Copilot | Tasks | PASS — FR-001–FR-007/SC-001–SC-004 mapped; existing real checkpoints preserved | Implement |
| Implement | Orchestrator policy/evals and WF-01 guidance | Copilot | Analyze PASS | PASS — auto-advance, recovery, no-dispatch-only, and decision boundaries documented | W4 checks |
| Converge | Final source against spec/plan/tasks | Copilot | Implement | PASS — FR-001–FR-007, SC-001–SC-004, T001–T007 achieved; no remaining artifact gaps | W9 handoff |

## 3. Acceptance và check plan

| Check ID | Nguồn | Expected | Bằng chứng | Kết quả |
|---|---|---|---|---|
| AUTO-GATE-C01 | FR-001, SC-001 | PASS technical stage auto-advances; no PASS/REWORK/STOP or generic continue prompt | Eval definition + policy review | PASS — new eval case 13 |
| AUTO-GATE-C02 | FR-002, FR-003, SC-002 | Fixable gap routes to owner and independent branch proceeds | Eval definition + policy review | PASS — new eval case 14 |
| AUTO-GATE-C03 | FR-004, FR-005, SC-003 | True user decision is specific and blocks dependent work only | Existing + new eval/policy review | PASS — existing case 10; checkpoint wording retained |
| AUTO-GATE-C04 | FR-006, FR-007, SC-004 | Work does not stop at dispatch; technical PASS, acceptance and authorization remain distinct | Policy review | PASS — dispatcher and handoff rules explicit |

## 4. W3–W7: Nhật ký thực thi

| Thời điểm | Stage | Fingerprint | Thao tác / kết quả | Bug / bước quay |
|---|---|---|---|---|
| 2026-12-07 | W0–W2 | `specs/003-autonomous-gate-progression/` | Spec Kit Specify, Clarify, Plan, Tasks and Analyze complete; found missing explicit auto-advance/no-dispatch-only rule and eval scenarios | Không có; chuyển W3 |
| 2026-12-07 | W3–W7 | [Final manifest](AGENT-COMPANY-AUTONOMY-001.after.sha256) | Updated orchestrator, WF-01, role chain and routing guidance; added auto-advance/recovery evals; static checks, clean and recheck PASS. | Không có; chuyển W8/W9 |

## 5. Clean

- W5/W7 PASS — scoped source/evaluation review and final static recheck completed; no temporary files or out-of-scope edits.

## 6. W8: Kết quả

| Hạng mục | Kết quả và bằng chứng |
|---|---|
| DOCUMENT_REVIEWED | PASS — orchestrator/Spec Kit policy, WF-01, role chain and routing |
| IMPLEMENTED | PASS — autonomous gate progression and recovery guidance/evals |
| CHECK_PASS | PASS — 14 eval cases/58 expectations/unique IDs; cases 13–14 cover auto-advance and recovery; policy/link checks pass |
| CLEAN_PASS | PASS — scope reviewed; `git diff --check` passes |
| BROWSER_VERIFIED | NOT_APPLICABLE — documentation/evaluation only |
| USER_ACCEPTED | Not required for technical policy PASS; genuine user checkpoints retained |
| Fingerprint cuối | 12 feature/source files: [SHA-256 manifest](AGENT-COMPANY-AUTONOMY-001.after.sha256); task card/board/log/manifest excluded |
| Bug | Không có |
| Giới hạn | Behavior benchmark/fresh-session suite NOT_RUN; no compatible harness found |
| Task status | PASS / W9 — autonomous policy updated; not a claim that behavior benchmark ran |

## 7. W9: Handoff

- Task tiếp theo: không có trong scope; behavior benchmark/fresh-session suite chỉ chạy nếu harness được yêu cầu hoặc bổ sung.
- Artifact phải giữ: feature SDD, orchestrator skill/evals, WF-01 guidance, task card và final manifest.
- Giữ nguyên checkpoint sản phẩm/visual, user acceptance và authorization; upstream Agent Company OS không bị sửa.
