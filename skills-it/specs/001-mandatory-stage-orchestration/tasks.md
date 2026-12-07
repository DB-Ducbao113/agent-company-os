# Tasks: Mandatory Stage Orchestration

**Input**: Design documents from `/specs/001-mandatory-stage-orchestration/`

**Prerequisites**: `spec.md`, `plan.md`, `research.md`, `data-model.md`, and
`quickstart.md`

**Tests**: No new test harness is requested. Existing evaluation definitions
and scoped static checks are included where they verify the stated requirements.

**Organization**: Tasks are grouped by user story. Shared guidance files mean
the story phases are intentionally sequential rather than parallel.

## Phase 1: Setup

**Purpose**: Verify the initialized Spec Kit project and active feature context.

- [x] T001 Verify repository ignore coverage and create root `.gitignore` for Python/local tooling artifacts; confirm Spec Kit 1.3.2 Copilot setup, constitution, approved baseline, and active feature pointer in `.gitignore`, `.specify/.gitignore`, `.specify/integration.json`, `.specify/memory/constitution.md`, `.specify/feature.json`, and `specs/001-mandatory-stage-orchestration/spec.md`.

---

## Phase 2: Foundational

**Purpose**: Establish the current source-of-truth policy before making changes.

- [x] T002 Compare the current orchestrator, WF-01, task template, repository instructions, evaluation definitions, and active task records against `specs/001-mandatory-stage-orchestration/spec.md` and `specs/001-mandatory-stage-orchestration/plan.md` using `skills/dev-orchestrator/SKILL.md`, `skills/dev-orchestrator/evals/evals.json`, `AGENTS.md`, `docs/workflow/README.md`, `docs/workflow/_TASK_TEMPLATE.md`, `docs/workflow/TASKS.md`, and `docs/workflow/EXECUTION_LOG.md`.

**Checkpoint**: Do not revise policy until the source audit identifies a specific
gap or inconsistency.

---

## Phase 3: User Story 1 - Start implementation only when ready (Priority: P1)

**Goal**: Ensure feature work cannot enter implementation before required
Spec Kit artifacts, stage reviews, and readiness evidence are complete.

**Independent Test**: Compare complete and incomplete SDD scenarios; only the
complete, reviewed scenario may be marked ready for implementation.

- [x] T003 [US1] Reconcile any readiness, stage-review, or stale-artifact gaps in `skills/dev-orchestrator/SKILL.md`, `docs/workflow/README.md`, `docs/workflow/_TASK_TEMPLATE.md`, and `AGENTS.md`; preserve already-compliant guidance.

**Checkpoint**: User Story 1 is complete when the readiness gate and review
sequence are explicit and consistent across the canonical guidance.

---

## Phase 4: User Story 2 - Resolve missing Spec Kit setup without bypassing SDD (Priority: P2)

**Goal**: Keep implementation blocked when Spec Kit setup or authorization is
missing, and resume with the next required stage when setup passes.

**Independent Test**: In a repository with Spec Kit absent, verify that the
setup prerequisite and blocker are recorded and no generic fallback or
dependent implementation is started.

- [x] T004 [US2] Reconcile missing-setup, baseline, authorization, and no-fallback guidance in `skills/dev-orchestrator/SKILL.md`, `AGENTS.md`, `docs/workflow/README.md`, `docs/workflow/tasks/SPECKIT-SETUP-001.md`, and `docs/workflow/TASKS.md`.

**Checkpoint**: User Story 2 is complete when setup status and required
authorization are accurate and feature work resumes only after setup passes.

---

## Phase 5: User Story 3 - Resume interrupted work and keep independent work moving (Priority: P3)

**Goal**: Preserve exact checkpoints, continue independent authorized work, and
report results without implying incomplete work passed.

**Independent Test**: Interrupt one dependent branch while an unrelated task
remains ready; verify the checkpoint is actionable and the independent task can
continue.

- [x] T005 [US3] Reconcile blocker ownership, `blockedAtStage`, `resumeStage`, independent-branch continuation, and handoff requirements in `skills/dev-orchestrator/SKILL.md`, `docs/workflow/_TASK_TEMPLATE.md`, and `docs/workflow/README.md`.

**Checkpoint**: User Story 3 is complete when a paused task can resume from its
recorded stage without losing valid artifacts or evidence.

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Confirm evaluation coverage, repository consistency, and durable
handoff records across all user stories.

- [x] T006 Map existing orchestrator evaluations to FR-001–FR-011 and SC-001–SC-005; add or adjust only missing expectations in `skills/dev-orchestrator/evals/evals.json`.
- [x] T007 Validate JSON, evaluation identifiers, ignore rules, and changed-file links; update completion evidence and next actions in `docs/workflow/tasks/DEV-ORCHESTRATOR-SPECKIT-001.md`, `docs/workflow/tasks/SPECKIT-SETUP-001.md`, `docs/workflow/tasks/DEV-ORCHESTRATOR-SDD-001.md`, `docs/workflow/TASKS.md`, and `docs/workflow/EXECUTION_LOG.md`.

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: Verify initialized Spec Kit and active feature context.
- **Foundational (Phase 2)**: Depends on Setup; establishes the evidence-based
  source audit and blocks policy changes until gaps are identified.
- **User Story 1 (Phase 3)**: Depends on the source audit.
- **User Story 2 (Phase 4)**: Depends on User Story 1 because both reconcile
  shared orchestrator and repository guidance files.
- **User Story 3 (Phase 5)**: Depends on User Story 2 because it updates the same
  shared orchestration guidance.
- **Polish (Phase 6)**: Depends on all user-story reviews and any required edits.

### User Story Dependencies

- **User Story 1 (P1)**: Starts after the foundational source audit.
- **User Story 2 (P2)**: Follows User Story 1 to avoid conflicting edits to
  shared guidance files.
- **User Story 3 (P3)**: Follows User Story 2 for the same shared-file reason.

### Parallel Opportunities

No implementation tasks are marked parallel: the stories reconcile overlapping
canonical guidance files, and their consistency depends on the preceding
story's reviewed policy.

## Parallel Example: Not Applicable

The scoped changes share source-of-truth documents, so parallel editing would
create avoidable conflicts. Independent work is not required for this feature.

## Implementation Strategy

### MVP First (User Story 1)

1. Complete setup verification and the source audit.
2. Reconcile and verify the P1 readiness gate.
3. Validate complete versus incomplete SDD scenarios before considering later
   story work ready.

### Incremental Delivery

1. Complete the P1 readiness gate.
2. Complete P2 missing-setup coordination.
3. Complete P3 interruption, recovery, and handoff behavior.
4. Validate evaluation definitions, links, task records, and final-source status.

## Notes

- Every policy change must address an identified gap; preserve already-correct
  behavior.
- Do not mark an evaluation as behavior-tested unless its harness was run.
- Do not commit or publish as part of this feature.
