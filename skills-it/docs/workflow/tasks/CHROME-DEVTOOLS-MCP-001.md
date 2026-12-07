# CHROME-DEVTOOLS-MCP-001 — optional Chrome DevTools MCP support

| Trường | Giá trị |
|---|---|
| Owner | Copilot |
| Milestone | Skills IT frontend research guidance |
| Status / currentStage | PASS / W9 — documentation, evals, checks, and convergence complete |
| Spec Kit / SDD source | Spec Kit 1.3.2, Copilot integration; `specs/004-chrome-devtools-mcp/`; specify, clarify, plan, tasks and analyze reviewed |
| Phụ thuộc | Existing frontend specialist, `rebuild_lens` MCP evidence workflow, and available browser fallback |
| Role chain / skipped roles | Orchestrator → frontend reconstruction specialist (docs/evals) → QA/static checks; runtime developer/integration skipped because runtime behavior is explicitly out of scope |
| Approval checkpoints | None for repository documentation; package installation and user MCP-client registration are not authorized by this task |
| blockedAtStage | N/A |
| Resume stage / nextAction | Complete. Optional Codex registration remains a separate user-authorized action; behavior benchmark and live-browser smoke test remain NOT_RUN. |
| Bug liên quan | None |

## 1. W0–W1: Bài toán và review

- Hành vi mong muốn: frontend specialist can select the official Chrome DevTools MCP for live browser evidence when already configured.
- Hiện trạng thực tế: `rebuild_lens` handles Capture/Comparison/Observation artifacts and returns plans; the specialist currently uses Playwright or an equivalent browser for live inspection.
- Input/output: user-approved route and capture → attributed live observations plus Skills IT artifact evidence kept separate.
- Quyền/lifecycle: the official server can inspect and modify browser contents; example uses a temporary isolated profile and disables optional usage/CrUX reporting.
- Nguồn API/version: official mirror `ChromeDevTools/chrome-devtools-mcp`, reviewed at commit `e202373c83df72fb10c512f3db0e989e6c117268`; npm package `1.15.0`; upstream source of truth is DevTools Frontend `for_agents/`.
- Review result: documentation/eval-only scope confirmed; no unresolved product decision.

## 2. W2: Phạm vi và cách làm

- Allowlist:
  - `.specify/feature.json`
  - `specs/004-chrome-devtools-mcp/**`
  - `skills/frontend-reconstruction-specialist/SKILL.md`
  - `skills/frontend-reconstruction-specialist/evals/evals.json`
  - `skills/frontend-reconstruction-specialist/references/chrome-devtools-mcp.md`
  - `docs/workflow/FRONTEND-EXTRACTION.md`
  - `docs/workflow/COMPONENT-REBUILD.md`
  - `mcp-server/README.md`
  - `docs/workflow/tasks/CHROME-DEVTOOLS-MCP-001.md`
  - `docs/workflow/TASKS.md`
  - `docs/workflow/EXECUTION_LOG.md`
- Ngoài phạm vi: installing the npm package; changing Codex/MCP client configuration; launching/connecting Chrome; modifying runtime source, schemas, permissions, captures, Studio or browser data; testing authenticated routes.
- Dependencies: no new software dependency; Spec Kit project setup/constitution already PASS.
- Spec Kit phase ledger:

| Phase | Artifact | Status | Exit / nextAction |
|---|---|---|---|
| Specify | `specs/004-chrome-devtools-mcp/spec.md` + quality checklist | PASS | Testable scope/requirements; no clarification markers |
| Clarify | Spec and checklist | PASS | No critical ambiguities; no user decision required |
| Plan | `plan.md`, `research.md`, `quickstart.md` | PASS | Source facts and docs-only design verified |
| Tasks | `tasks.md` | PASS | Six scoped tasks with paths/dependencies |
| Analyze | Spec × plan × tasks | PASS | FR/SC coverage complete; no blocking findings |
| Implement | Skill/docs/evals | PASS | T001–T006 complete; static checks recorded below |
| Converge | Final source against spec | PASS | FR-001–FR-008, SC-001–SC-005, T001–T006 and plan decisions reviewed; no remaining gaps |

- Input coverage: short request and prior confirmation mapped to optional official MCP live inspection; source/publication/privacy facts mapped to FR-004/005; no dropped clauses.
- Approval checkpoints: none during docs work; the guide will state manual registration remains the user's action.
- Condition to stop: if official source no longer supports the documented flags/version, return to W1/plan and update dependent artifacts before use.

## 3. Acceptance and check plan

| Check ID | Source | Check | Expected | Result |
|---|---|---|---|---|
| CDM-C01 | FR-001–FR-003 | Review skill/workflow tool selection | live MCP optional; `rebuild_lens` owns packs; existing browser fallback retained | PASS — skill and both workflow guides reviewed |
| CDM-C02 | FR-004–FR-005 | Compare setup example with official source and review warnings | pinned version/options correct; isolated profile; usage and CrUX off; profile/data risk explained | PASS — version 1.15.0 and three setup flags documented against reviewed upstream commit |
| CDM-C03 | FR-006, FR-008 | Parse eval JSON and inspect cases | unique IDs; available/unavailable path, evidence attribution, scope/privacy covered | PASS — 6 cases, 6 unique IDs, expectations present |
| CDM-C04 | SC-004 | Resolve changed Markdown links and run `git diff --check` | all new links valid; no whitespace errors | PASS — 9/9 scoped links; `git diff --check`; 8 new files whitespace-clean |
| CDM-C05 | FR-007, SC-005 | Review diff and final client/runtime state | no package install, client config edit, browser launch, or runtime changes | PASS — no package/client/runtime/browser changes |

Coverage matrix:

| Requirement | Check | Evidence | Result |
|---|---|---|---|
| FR-001–003 | CDM-C01 | Skill/workflow docs | PASS |
| FR-004–005 | CDM-C02 | MCP README and upstream source links | PASS |
| FR-006, FR-008 | CDM-C03 | Eval JSON | PASS |
| FR-007, SC-005 | CDM-C05 | Diff/inventory | PASS |
| SC-001–002 | CDM-C01, CDM-C02 | Docs review | PASS |
| SC-003 | CDM-C03 | Eval JSON parse and case review | PASS |
| SC-004 | CDM-C04 | Link-check output and Git diff | PASS |

## 4. W3–W7: Nhật ký thực thi

| Thời điểm | Stage | Fingerprint nguồn | Thao tác / kết quả | Bug / bước quay về |
|---|---|---|---|---|
| 2026-12-07 | W0–W2 | Spec Kit feature 004 | Read current workflow and source; specify/clarify/plan/tasks/analyze reviewed; no critical findings | None |
| 2026-12-07 | W3–W7 | Feature 004 implementation | Added optional MCP guidance, setup docs, workflow links, and 3 regression evals; T001–T006 complete | None |
| 2026-12-07 | W7–W9 | Final checks and convergence | CDM-C01–C05 PASS; 9/9 links, JSON/eval checks and scoped diff checks PASS; cross-artifact analysis found no gaps; final source fingerprint recorded | No remaining work in scope |

## 5. Clean 1 / Clean 2

- Review diff/inventory and scope: PASS — documentation/eval-only; no package, client config, runtime, browser launch, or browser data access.
- Debug, dead code, formatting: no runtime code in scope.
- Resource teardown: not applicable; no browser/server started.
- Temporary files/data: no package, browser profile, or page data created.
- Clean result: PASS — scoped diff reviewed; newly created documents have no trailing whitespace.

## 6. W8: Result

| Item | Result |
|---|---|
| DOCUMENT_REVIEWED | PASS — skill, setup docs, workflow guidance, evals, and Spec Kit artifacts reviewed |
| IMPLEMENTED | PASS — T001–T006 complete |
| CHECK_PASS | PASS — CDM-C01–C05; 6 eval cases with unique IDs; 9/9 scoped links; `git diff --check` |
| CLEAN_PASS | PASS — no out-of-scope package, client config, runtime, or browser changes |
| BROWSER_VERIFIED | NOT_APPLICABLE — documentation/eval-only scope; no live browser launch authorized |
| USER_ACCEPTED | NOT_APPLICABLE — no UI/runtime behavior changed |
| Fingerprint final | [SHA-256 manifest](CHROME-DEVTOOLS-MCP-001.after.sha256) for 13 feature/source files; task card, board, execution log, and manifest excluded |
| Bugs | None known |
| Limitations | Behavior benchmark and browser smoke test are intentionally NOT_RUN |
| Task status | PASS / W9 — artifact convergence; behavior benchmark and live-browser smoke test NOT_RUN |

## 7. W9: Handoff

- Next task: none in this feature. User may separately authorize MCP client registration.
- Preserve `specs/004-chrome-devtools-mcp/` and the official source/version evidence.
- If any static check fails: record the finding, fix at its owning documentation/eval file, and rerun affected checks.
