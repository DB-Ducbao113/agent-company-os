# Tasks: Autonomous Gate Progression

**Input**: Design documents from `/specs/003-autonomous-gate-progression/`

**Prerequisites**: `spec.md`, `plan.md`, `research.md`, `data-model.md`, and `quickstart.md`

**Tests**: Existing evaluation definitions and scoped static checks verify policy behavior; no behavior harness is assumed.

**Organization**: Tasks are sequential because they update shared orchestration policy and its evidence.

## Phase 1: Setup

**Purpose**: Verify the initialized Spec Kit feature and the approved local scope.

- [x] T001 Confirm Spec Kit feature state, existing autonomous-policy guidance, user decision boundaries, and local-only scope in `.specify/feature.json`, `.specify/memory/constitution.md`, `skills/dev-orchestrator/SKILL.md`, and `docs/workflow/ROLE-CHAIN.md`.

## Phase 2: Foundational

**Purpose**: Establish policy and evaluation gaps before edits.

- [x] T002 Compare `skills/dev-orchestrator/SKILL.md`, `skills/dev-orchestrator/evals/evals.json`, `docs/workflow/README.md`, `docs/workflow/ROLE-CHAIN.md`, and `docs/workflow/ROUTING-MATRIX.md` against `specs/003-autonomous-gate-progression/spec.md`; record exact gaps in `docs/workflow/tasks/AGENT-COMPANY-AUTONOMY-001.md`.

---

## Phase 3: User Story 1 - Continue automatically after technical gates (Priority: P1)

**Goal**: Make passing technical gates advance without user approval.

**Independent Test**: Review the orchestrator contract and evaluation case; it proceeds through authorized passing stages without PASS/REWORK/STOP prompts.

- [x] T003 [US1] Clarify in `skills/dev-orchestrator/SKILL.md` that a passing Spec Kit/WF-01 gate automatically advances, no "continue?" prompt is allowed while authorized work remains, and lack of an agent tool does not end at dispatch-only.
- [x] T004 [US1] Add an orchestrator evaluation case in `skills/dev-orchestrator/evals/evals.json` for complete reviewed SDD, passing technical gates, no user-owned checkpoint, and autonomous completion.

---

## Phase 4: User Story 2 - Resolve technical gaps by re-coordinating (Priority: P2)

**Goal**: Route fixable technical gaps to owners and keep independent work moving.

**Independent Test**: Review policy and evaluation coverage for in-scope recovery without user choice of routine steps.

- [x] T005 [US2] Add or update an orchestrator evaluation case in `skills/dev-orchestrator/evals/evals.json` for an identifiable technical gap, automatic owner re-coordination, resumable status, and continuation of an independent branch.

---

## Phase 5: User Story 3 - Pause only for a real user decision (Priority: P3)

**Goal**: Preserve material decision and authorization checkpoints while preventing per-gate waits.

**Independent Test**: Review role/workflow guidance to verify user pauses are limited to material product/architecture decisions, user-owned acceptance, and ungranted consequential actions.

- [x] T006 Align `docs/workflow/README.md`, `docs/workflow/ROLE-CHAIN.md`, and `docs/workflow/ROUTING-MATRIX.md` with the automatic transition rule and explicit user-checkpoint list; retain visual-direction, product-acceptance, and release authorization boundaries.

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Validate requirements/evaluations and record final evidence.

- [x] T007 Validate orchestrator eval JSON, unique IDs, autonomy/recovery/checkpoint coverage, scoped Markdown links, role-policy consistency, and `git diff --check`; update `docs/workflow/tasks/AGENT-COMPANY-AUTONOMY-001.md`, `docs/workflow/TASKS.md`, and `docs/workflow/EXECUTION_LOG.md`.

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: Verify Spec Kit and scope.
- **Foundational (Phase 2)**: Depends on Setup; identifies exact changes.
- **User Story 1 (Phase 3)**: Depends on the audit.
- **User Story 2 (Phase 4)**: Follows P1 to prevent concurrent edits to the same evaluation file.
- **User Story 3 (Phase 5)**: Follows P1/P2 and preserves already-valid checkpoint policy.
- **Polish (Phase 6)**: Depends on all stories.

### User Story Dependencies

- **User Story 1 (P1)**: Starts after the source audit; T003 precedes T004.
- **User Story 2 (P2)**: Follows US1; T005 edits the shared orchestrator evaluation file.
- **User Story 3 (P3)**: Follows US1 and US2; T006 updates shared workflow guidance.

### Parallel Opportunities

No tasks are marked parallel because role policy, evaluation coverage, and user checkpoint boundaries must stay consistent.

## Implementation Strategy

Complete the automatic passing-gate behavior first, then recoverable-gap behavior,
then verify true user checkpoints remain intact. Validate the final policy and
evaluation set before recording W9. Do not modify the upstream Agent Company OS
repository or release any changes.

## Notes

- Task paths are repository-relative.
- Behavior evaluation is not claimed unless its harness is available and run.
- Do not remove real product, visual-direction, authorization, or user-acceptance decisions.
