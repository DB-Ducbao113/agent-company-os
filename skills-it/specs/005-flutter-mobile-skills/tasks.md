---
description: "Implementation tasks for Flutter and mobile specialist skills"
---

# Tasks: Essential Flutter Mobile Skills

**Input**: Design documents from `specs/005-flutter-mobile-skills/`

**Prerequisites**: `plan.md`, `spec.md`, `research.md`, and `quickstart.md`

**Tests**: No Flutter runtime tests are required. Static documentation, role-routing, frontmatter, and evaluation checks are required by the specification.

## Phase 1: Setup

**Purpose**: Confirm existing skill and role conventions before adding specialists.

- [X] T001 Review existing skill/evaluation patterns and role routing in `skills/frontend-developer/`, `skills/qa-engineer/`, `skills/dev-orchestrator/`, `docs/workflow/ROLE-CHAIN.md`, and `docs/workflow/ROUTING-MATRIX.md`.

## Phase 2: Foundational

**Purpose**: No shared runtime or infrastructure prerequisite exists; this is a documentation-only feature.

## Phase 3: User Story 1 - Implement Flutter features (Priority: P1)

**Goal**: Provide a Flutter/Dart implementation specialist that follows the target project's conventions and platform constraints.

**Independent Test**: Review the skill and at least three eval cases for project discovery, existing-pattern reuse, platform boundary, accessibility, focused checks, and handoff.

- [X] T002 [P] [US1] Create `skills/flutter-developer/SKILL.md` and `skills/flutter-developer/evals/evals.json` with implementation ownership, workflow, authorized-scope boundary, handoffs, and at least three distinct regression cases.

## Phase 4: User Story 2 - Verify Flutter applications (Priority: P1)

**Goal**: Provide mobile-specific QA guidance that selects test layers and reports platform/device evidence accurately.

**Independent Test**: Review the skill and at least three eval cases for Flutter test layers, lifecycle/permission/recovery coverage, platform targets, and truthful NOT_RUN/NOT_VERIFIED reporting.

- [X] T003 [P] [US2] Create `skills/mobile-qa-engineer/SKILL.md` and `skills/mobile-qa-engineer/evals/evals.json` with test selection, authorized-scope and device/emulator/simulator evidence boundaries, handoffs, and at least three distinct regression cases.

## Phase 5: User Story 3 - Route mobile work to the right roles (Priority: P2)

**Goal**: Make both specialists discoverable without displacing existing cross-cutting roles.

**Independent Test**: Review dispatcher, role chain, and routing matrix for Flutter implementation, mobile QA/device evidence, security and architecture handoffs, general QA, and Flutter Web distinction.

- [X] T004 [US3] Integrate the new specialists and handoffs into `skills/dev-orchestrator/SKILL.md`, `docs/workflow/ROLE-CHAIN.md`, and `docs/workflow/ROUTING-MATRIX.md`.

## Phase 6: Polish & Cross-Cutting Validation

**Purpose**: Validate coverage and record the completed feature without claiming unavailable device or behavior benchmark runs.

- [X] T005 Validate `skills/flutter-developer/evals/evals.json` and `skills/mobile-qa-engineer/evals/evals.json` as JSON with unique IDs and matching skill names; verify frontmatter, scoped links, requirement coverage, routing, whitespace, and `specs/005-flutter-mobile-skills/quickstart.md`.
- [X] T006 Record scope, Spec Kit stage outcomes, checks, evidence, and limitations in `docs/workflow/tasks/FLUTTER-MOBILE-SKILLS-001.md`, `docs/workflow/TASKS.md`, and `docs/workflow/EXECUTION_LOG.md`.

## Dependencies & Execution Order

- T001 is complete and unblocks skill implementation.
- T002 and T003 can run in parallel because they own separate skill directories.
- T004 depends on T002 and T003 so every route points to an implemented skill.
- T005 depends on T002–T004; T006 records the verified final state after T005.

## Parallel Opportunities

- T002 and T003 may run in parallel; no file ownership overlaps.

## Implementation Strategy

1. Deliver US1 as the MVP, then US2 as a separate mobile QA capability.
2. Integrate both specialists into canonical routing only after their skill definitions exist.
3. Validate all three stories together and record behavior benchmarks/device checks as NOT_RUN unless actually executed.
