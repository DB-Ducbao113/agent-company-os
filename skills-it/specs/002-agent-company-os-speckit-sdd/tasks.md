# Tasks: Agent Company SDD Alignment

**Input**: Design documents from `/specs/002-agent-company-os-speckit-sdd/`

**Prerequisites**: `spec.md`, `plan.md`, `research.md`, `data-model.md`, and `quickstart.md`

**Tests**: Existing evaluation definitions and scoped static checks verify this documentation-only change; no behavior runner is assumed.

**Organization**: Tasks follow the reviewed user stories and shared-file dependencies.

## Phase 1: Setup

**Purpose**: Verify the active Spec Kit feature and allowed local scope.

- [x] T001 Confirm active feature path, Spec Kit setup, source inventory, and upstream exclusion in `.specify/feature.json`, `.specify/integration.json`, `AGENTS.md`, and `docs/workflow/tasks/AGENT-COMPANY-OS-MERGE-001.md`.

## Phase 2: Foundational

**Purpose**: Establish current source-of-truth policy before changing role guidance.

- [x] T002 Compare `skills/business-analyst/SKILL.md`, `skills/business-analyst/evals/evals.json`, `docs/workflow/ROLE-CHAIN.md`, and `docs/workflow/ROUTING-MATRIX.md` against `specs/002-agent-company-os-speckit-sdd/spec.md` and the constitution; record each confirmed gap in `docs/workflow/tasks/AGENT-COMPANY-SDD-ALIGN-001.md`.

---

## Phase 3: User Story 1 - Create requirements through Spec Kit (Priority: P1)

**Goal**: Align BA requirements authorship and evaluation with mandatory Spec Kit SDD.

**Independent Test**: Review the BA contract and parse its evaluation suite; verify feature SDD uses active Spec Kit artifacts and generic SDD cannot bypass missing stages.

- [x] T003 [US1] Update `skills/business-analyst/SKILL.md` so feature/implementation SDD uses active Spec Kit artifacts, clarifications, and reviews; keep `docs/sdd` templates as supporting material only.
- [x] T004 [US1] Update `skills/business-analyst/evals/evals.json` to cover Spec Kit artifact use and rejection of generic SDD fallback; preserve valid JSON and unique case IDs.

---

## Phase 4: User Story 2 - Route SDD work through the unified role chain (Priority: P2)

**Goal**: Make stage ownership and implementation readiness clear while retaining WF-01.

**Independent Test**: Review both role-routing documents; verify orchestrator/BA responsibilities, reviewed-stage readiness, and one canonical workflow.

- [x] T005 [US2] Update `docs/workflow/ROLE-CHAIN.md` to assign Spec Kit stage coordination/readiness to the orchestrator and requirements quality/clarification to the business analyst.
- [x] T006 [US2] Update `docs/workflow/ROUTING-MATRIX.md` to make reviewed Spec Kit artifacts a prerequisite for implementation routing without creating a second gate sequence.

## Phase 5: Polish & Cross-Cutting Concerns

**Purpose**: Validate coverage and record final local handoff.

- [x] T007 Validate BA eval JSON, unique IDs, scoped Markdown links, role-policy consistency, and `git diff --check`; update `docs/workflow/tasks/AGENT-COMPANY-SDD-ALIGN-001.md`, `docs/workflow/TASKS.md`, and `docs/workflow/EXECUTION_LOG.md` with the local alignment result and unrun behavior-evaluation limitation.

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: Verify initialized Spec Kit and scope.
- **Foundational (Phase 2)**: Depends on Setup; confirms exact gaps before editing.
- **User Story 1 (Phase 3)**: Depends on the source audit.
- **User Story 2 (Phase 4)**: Depends on User Story 1 so the role chain describes the actual BA contract.
- **Polish (Phase 5)**: Depends on both stories.

### User Story Dependencies

- **User Story 1 (P1)**: Starts after the source audit; tasks T003 and T004 share the BA contract and are sequential.
- **User Story 2 (P2)**: Starts after User Story 1; T005 and T006 are sequential policy documentation updates.

### Parallel Opportunities

No tasks are marked parallel because the BA contract, evaluation, and routing policy must be reviewed together and their shared terminology should remain consistent.

## Implementation Strategy

Complete the BA contract and evaluation first as the P1 increment. Then align
the role chain and routing matrix, validate all changed guidance against the
specification, and update the local task records. Do not edit or publish the
upstream Agent Company OS repository.

## Notes

- Task paths are repository-relative.
- Behavior evaluation is not claimed unless its runner is available and run.
- No runtime, license, or upstream repository changes are in scope.
