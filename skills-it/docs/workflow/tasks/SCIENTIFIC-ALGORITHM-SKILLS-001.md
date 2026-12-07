# Task SCIENTIFIC-ALGORITHM-SKILLS-001 — Build the science-to-code skill suite

| Field | Value |
|---|---|
| Owner | Copilot |
| Milestone | Skills IT scientific algorithm workflow |
| Status / currentStage | PASS / W9 |
| Spec Kit / SDD source | Spec Kit 1.3.2, Copilot integration; [feature spec](../../../specs/006-scientific-algorithm-skills/spec.md), [plan](../../../specs/006-scientific-algorithm-skills/plan.md), [tasks](../../../specs/006-scientific-algorithm-skills/tasks.md) |
| Dependencies | None |
| Role chain / skipped roles | Orchestrator → literature research → method review → algorithm implementation → independent model validation; existing app, security, architecture, and QA roles remain conditional by scope |
| Approval checkpoints | None; no app/runtime change, external installation, data access, or release |
| blockedAtStage | N/A |
| Resume stage / nextAction | N/A — task complete |
| Related bug | None |

## 1. W0–W1: Problem and review

- User need: a science-based development skill set covering source search, scientific validation, and additional roles for explaining and translating mathematical methods into application code.
- Existing state reviewed: Skills IT instructions, task board/log, Spec Kit constitution and scripts, role chain/routing, Flutter/developer/QA roles, and evaluation conventions.
- Scope selected: four distinct roles — `scientific-literature-researcher`, `scientific-method-reviewer`, `scientific-algorithm-engineer`, and `scientific-model-validator`.
- AEKF is an example, not a fully specified model. No AEKF equations, state vector, or adaptation rule is assumed without an exact source.
- Specification checklist: all items checked; no blocking clarification remains.

## 2. W2: Scope and approach

- Allowlist: four new skill directories under `skills/`, `skills/dev-orchestrator/SKILL.md`, `docs/workflow/ROLE-CHAIN.md`, `docs/workflow/ROUTING-MATRIX.md`, `specs/006-scientific-algorithm-skills/`, and active feature pointer `.specify/feature.json`.
- Out of scope: application implementation, Flutter configuration/dependencies, external skill installation, publishing, empirical research claims, and device/data validation.
- Evidence decisions: use source-specific, claim-level citations; distinguish theoretical/method review, code verification, empirical model validation, and operational suitability.
- Research references: active NASA-STD-7009B page for model/simulation credibility; NIST TN 1297 for measurement uncertainty when relevant; NIST/SEMATECH model-fit guidance for the scoped residual-analysis example.
- Marketplace candidates reviewed but not installed because the available candidates were low-adoption or platform-specific and did not cover the full local workflow.
- No data model, API contract, application migration, or dependency is required.

### Spec Kit phase ledger

| Stage | Artifact | Result |
|---|---|---|
| Specify | `specs/006-scientific-algorithm-skills/spec.md` | PASS — four user stories, 13 FRs, six SCs, boundaries and edge cases |
| Clarify | Spec assumptions and `research.md` | PASS — four-role lifecycle selected; AEKF variant must come from an exact source |
| Plan | `plan.md`, `research.md`, `quickstart.md` | PASS — four role boundaries, sources, routing, and static checks defined |
| Tasks | `tasks.md` | PASS — eight tasks; four independent skill/eval tasks, then route, validate, and record |
| Analyze | Spec/plan/tasks/constitution cross-review | PASS — 27 obligations mapped (13 FR, 6 SC, 8 acceptance scenarios); no uncovered requirement or constitution conflict |
| Implement | Tasks T001–T008 | PASS — four skill/eval suites and three routing artifacts integrated |
| Converge | Final source against spec, plan, tasks, and constitution | PASS — no remaining work; no convergence tasks appended |

## 3. Acceptance and check plan

| Check ID | Source | Expected | Result / evidence |
|---|---|---|---|
| SCI-C01 | FR-001–FR-008, SC-001–SC-004 | Source/method/code/model-validation roles have distinct boundaries and evidence rules | PASS — skill definitions and evals reviewed; four cases per role |
| SCI-C02 | FR-005–FR-006, US3 | Equation/symbol/source/units map to pseudocode/code/app boundary, with user-facing explanation and unresolved assumptions preserved | PASS — algorithm engineer skill/evals cover sourced and ambiguous methods |
| SCI-C03 | FR-009–FR-010, SC-005 | Dispatcher, role chain, and routing sequence preserve existing Flutter, architecture, security, review, and QA owners | PASS — all four role routes and handoffs present |
| SCI-C04 | FR-011–FR-013, SC-006 | Valid skill/eval formats, authorized-scope boundary, traceability, and documentation-only scope | PASS — static validation; no app/dependency changes or scientific/device validation claims |

## 4. W3–W7: Execution

- Added four skills and four eval files, each with four unique regression cases.
- Added the sequence and handoffs to the dispatcher, role chain, and routing matrix.
- Static checks ran in Windows PowerShell. No application, dependency, generated build, or external skill was changed or installed.
- Behavior eval benchmark, Flutter app tests, empirical model validation, and device checks were NOT_RUN; no target app/dataset was supplied.
- Final SHA-256 manifest covers the active feature pointer, feature SDD, four skill/eval suites, dispatcher, and canonical role documents; receipt/board/log/manifest excluded. See [manifest](SCIENTIFIC-ALGORITHM-SKILLS-001.after.sha256).

## 5. Clean

- Reviewed scoped files, links, role boundaries, evidence claims, and eval definitions.
- No formula or scientific conclusion was asserted as empirically valid.
- No out-of-scope application code, dependency, data, device, or temporary file was added.
- Scoped Markdown whitespace validation passed.

## 6. W8: Result

| Item | Result |
|---|---|
| DOCUMENT_REVIEWED | PASS — source provenance, role boundaries, and evidence classes reviewed |
| IMPLEMENTED | PASS — four specialist skills, 16 eval cases, and three routing updates |
| CHECK_PASS | PASS — JSON, frontmatter, links, route coverage, task format, and requirement coverage |
| CLEAN_PASS | PASS — scoped files only; no trailing whitespace |
| SCIENTIFIC_MODEL_VALIDATED | NOT_APPLICABLE — the task creates guidance; no scientific algorithm/data was supplied |
| APP/DEVICE_VERIFIED | NOT_APPLICABLE — no app or device work in scope |
| USER_ACCEPTED | NOT_APPLICABLE — internal skill-library update |
| Fingerprint | [18-file SHA-256 manifest](SCIENTIFIC-ALGORITHM-SKILLS-001.after.sha256); task card/board/log/manifest excluded |
| Bugs | None |
| Limitations | Behavior eval benchmark, empirical model validation, and Flutter/device tests NOT_RUN |
| Task status | PASS |

## 7. W9: Handoff

- No implementation task remains in this scope.
- For a real AEKF task, first identify the exact paper/variant and intended inputs; do not infer equations from the acronym.
- Keep reference-code checks separate from empirical trajectory validation and app/device acceptance.
