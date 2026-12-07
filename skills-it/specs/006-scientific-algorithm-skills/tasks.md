---
description: "Implementation tasks for the scientific algorithm skills suite"
---

# Tasks: Scientific Algorithm Skills Suite

**Input**: Design documents from `specs/006-scientific-algorithm-skills/`

**Prerequisites**: `plan.md`, `spec.md`, `research.md`, and `quickstart.md`

**Tests**: No runtime application tests are required. Validate skill contracts, eval cases, scientific workflow boundaries, links, routing, and SDD convergence.

## Phase 1: Setup

**Purpose**: Verify repository conventions and source decisions before creating specialist roles.

- [X] T001 Review existing skill/evaluation patterns, cross-cutting role boundaries, official model-validation/uncertainty references, and marketplace candidate fit in `skills/`, `docs/workflow/ROLE-CHAIN.md`, `docs/workflow/ROUTING-MATRIX.md`, and `specs/006-scientific-algorithm-skills/research.md`.

## Phase 2: Foundational

**Purpose**: No shared runtime or infrastructure prerequisite exists; all deliverables are skill/evaluation and routing documentation.

## Phase 3: User Story 1 - Find and trace scientific sources (Priority: P1)

**Goal**: Provide a source-research skill that identifies the exact method and preserves claim-level evidence.

**Independent Test**: Review the skill and evals for source quality, exact variant/version, conflicts, inaccessible evidence, and no fabricated references.

- [X] T002 [P] [US1] Create `skills/scientific-literature-researcher/SKILL.md` and `skills/scientific-literature-researcher/evals/evals.json` with search/provenance guidance, source boundaries, handoffs, and at least four distinct cases.

## Phase 4: User Story 2 - Review scientific validity and assumptions (Priority: P1)

**Goal**: Provide independent review of method assumptions and evidence without conflating derivation, implementation verification, empirical validity, and operational suitability.

**Independent Test**: Review the skill and evals for source-linked assumptions/equations/units, applicability, limitations, and explicit evidence categories.

- [X] T003 [P] [US2] Create `skills/scientific-method-reviewer/SKILL.md` and `skills/scientific-method-reviewer/evals/evals.json` with method-review criteria, independent-review boundaries, handoffs, and at least four distinct cases.

## Phase 5: User Story 3 - Translate a method into application code (Priority: P1)

**Goal**: Map sourced mathematical definitions into explainable algorithm code and a clear application boundary.

**Independent Test**: Review the skill and evals for equation/symbol/unit traceability, pseudocode, code ownership, Flutter integration handoff, and unresolved-variant handling.

- [X] T004 [P] [US3] Create `skills/scientific-algorithm-engineer/SKILL.md` and `skills/scientific-algorithm-engineer/evals/evals.json` with equation-to-code mapping, explanation requirements, app integration boundaries, and at least four distinct cases.

## Phase 6: User Story 4 - Verify numerical implementation and model behavior (Priority: P1)

**Goal**: Provide independent numerical and model-behavior checks with truthful evidence classes.

**Independent Test**: Review the skill and evals for independent expected results, numerical invariants, uncertainty/sensitivity, reproducibility, and missing-data limits.

- [X] T005 [P] [US4] Create `skills/scientific-model-validator/SKILL.md` and `skills/scientific-model-validator/evals/evals.json` with verification strategy, author/validator separation, evidence boundaries, and at least four distinct cases.

## Phase 7: Cross-Cutting Role Integration

**Purpose**: Make the four specialists discoverable in dependency order while retaining existing application and cross-cutting owners.

**Integration Check**: Review dispatcher, role chain, and routing matrix for the research → method review → implementation → independent validation path and handoffs to Flutter, architecture, security, and QA.

- [X] T006 Integrate the four scientific roles and their conditional sequence into `skills/dev-orchestrator/SKILL.md`, `docs/workflow/ROLE-CHAIN.md`, and `docs/workflow/ROUTING-MATRIX.md`.

## Phase 8: Polish & Cross-Cutting Validation

**Purpose**: Validate requirements and record the feature without claiming a research benchmark or application validation that was not run.

- [X] T007 Validate the four eval files as JSON with matching skill names, unique IDs, required fields, and at least four cases each; verify frontmatter, scoped links, source/evidence boundaries, routing, requirement coverage, task format, and whitespace in `specs/006-scientific-algorithm-skills/quickstart.md`.
- [X] T008 Record Spec Kit stages, scope, checks, limitations, and final fingerprint in `docs/workflow/tasks/SCIENTIFIC-ALGORITHM-SKILLS-001.md`, `docs/workflow/TASKS.md`, and `docs/workflow/EXECUTION_LOG.md`.

## Dependencies & Execution Order

- T001 is complete and unblocks specialist definition.
- T002, T003, T004, and T005 can run in parallel because each owns a separate skill directory.
- T006 depends on T002–T005 so every route points to a defined role.
- T007 depends on T002–T006; T008 records the final checked state after T007.

## Parallel Opportunities

- T002–T005 are independent skill-directory tasks after T001.

## Implementation Strategy

1. Create all four specialist contracts and evals as separate, independently reviewable deliverables.
2. Integrate their dependency order and cross-role handoffs after role definitions exist.
3. Validate source traceability, validity/verification distinctions, equation mapping, and final routing; report behavior benchmarks as NOT_RUN unless actually executed.
