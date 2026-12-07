# Feature Specification: Mandatory Stage Orchestration

**Feature Branch**: `master`

**Created**: 2026-12-07

**Status**: Draft

**Input**: User description: "Require Spec Kit SDD stage-by-stage, proactively coordinate through completion, and resume or re-coordinate when requirements or stages are incomplete instead of stopping abruptly."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Start implementation only when ready (Priority: P1)

As a user requesting a feature, I need the orchestrator to establish that the required specification and planning stages are complete before work is assigned, so implementation follows reviewed requirements rather than assumptions.

**Why this priority**: An implementation started without approved requirements, dependencies, and acceptance criteria can produce work that does not meet the request.

**Independent Test**: Submit one feature request with complete reviewed SDD artifacts and another with a required artifact missing; verify only the complete request is routed to implementation.

**Acceptance Scenarios**:

1. **Given** a feature request with all required, reviewed SDD artifacts, **When** the orchestrator assesses readiness, **Then** it records the evidence and may route implementation work to the appropriate role.
2. **Given** a feature request missing a required stage or review, **When** the orchestrator assesses readiness, **Then** implementation is not dispatched and the missing stage is identified.

---

### User Story 2 - Resolve missing Spec Kit setup without bypassing SDD (Priority: P2)

As a user working in a repository without Spec Kit initialized, I need the orchestrator to coordinate the required setup and preserve the authorization boundary, so the feature does not silently switch to a different process or begin prematurely.

**Why this priority**: Setup gaps must be resolved without weakening the user's explicit requirement that Spec Kit SDD is mandatory.

**Independent Test**: Assess a feature request in a repository without Spec Kit; verify a setup prerequisite and exact blocker are recorded, no implementation is dispatched, and work resumes after setup is verified.

**Acceptance Scenarios**:

1. **Given** Spec Kit is absent or not initialized, **When** a feature request is assessed, **Then** the orchestrator creates or identifies a setup prerequisite and records any required authorization.
2. **Given** setup or authorization is blocked, **When** the orchestrator continues coordination, **Then** it does not substitute a generic SDD process or dispatch dependent implementation work.
3. **Given** setup and constitution are complete, **When** the feature resumes, **Then** it continues with the next required feature stage.

---

### User Story 3 - Resume interrupted work and keep independent work moving (Priority: P3)

As a user whose task is interrupted by a blocker or context change, I need the orchestrator to preserve the exact resume point and continue independent authorized work, so progress and prior evidence are not lost.

**Why this priority**: A resumable record prevents abrupt termination, duplicated completed work, and unnecessary blocking of unrelated tasks.

**Independent Test**: Interrupt a multi-stage task and provide an independent task; verify the blocked branch has an actionable resume record while the independent task can continue.

**Acceptance Scenarios**:

1. **Given** a stage is blocked, **When** the orchestrator records the pause, **Then** the blocker, evidence, owner, blocked stage, resume stage, and next action are available in the task record.
2. **Given** the blocker is resolved, **When** work resumes, **Then** the orchestrator continues from the recorded stage and preserves prior passing artifacts and checks.
3. **Given** an unrelated task has no dependency on the blocked stage, **When** orchestration continues, **Then** the unrelated task remains eligible to proceed within its authorization and scope.

### Edge Cases

- The installed Spec Kit version or integration differs from what existing task records describe.
- An upstream requirement changes after dependent SDD artifacts have been reviewed.
- A stage output exists but does not meet its exit criteria or has no identifiable reviewer.
- A user decision or tool/environment limitation blocks one dependency but not independent work.
- Context is interrupted after a stage completed but before the task ledger was updated.
- The final outcome includes checks that were not run, product acceptance that is pending, or unresolved failures.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Before implementation is assigned, the orchestrator MUST establish the repository's Spec Kit setup, integration, current feature stage, and required artifacts.
- **FR-002**: The orchestrator MUST prevent implementation from starting until the applicable Spec Kit artifacts and stage reviews meet their exit criteria.
- **FR-003**: The orchestrator MUST NOT replace required Spec Kit SDD with a generic process when setup or an artifact is missing; it MUST record and coordinate the setup or stage prerequisite.
- **FR-004**: For each stage, the task record MUST identify the stage, input, output artifact and version, owner or reviewer, dependency, status, exit criteria, and next action.
- **FR-005**: The orchestrator MUST review each stage output before advancing; when an upstream artifact changes, it MUST identify dependent outputs that require review or are stale.
- **FR-006**: The orchestrator MUST route work by the task's roles and actual dependencies while keeping WF-01 as the single canonical execution workflow.
- **FR-007**: A blocker MUST prevent only dependent work; independent authorized work MUST remain eligible to proceed.
- **FR-008**: A paused task MUST retain blocker evidence, owner, `blockedAtStage`, `resumeStage`, and a concrete `nextAction`; resumption MUST preserve valid completed work.
- **FR-009**: The handoff MUST distinguish completed work and checks from failed, blocked, unrun, unverified, and pending user-acceptance items.
- **FR-010**: The orchestrator MUST request user decisions for material unresolved choices or required authorization, but MUST NOT require user approval at every technical stage.
- **FR-011**: Before implementation readiness is declared, the task MUST have testable acceptance criteria, identified dependencies and owners, a check plan, and explicit approval checkpoints where needed.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: In all evaluated scenarios with a missing required SDD artifact or review, no dependent implementation work is dispatched.
- **SC-002**: Every stage transition in evaluated scenarios has a reviewed output and a task record containing its status, owner or reviewer, exit result, and next action.
- **SC-003**: In all evaluated interruption scenarios, the task resumes at its recorded stage without treating an unverified result as PASS or repeating a valid completed stage unnecessarily.
- **SC-004**: Every final handoff in evaluated scenarios distinguishes checks actually run from checks not run, blockers, and pending user acceptance.
- **SC-005**: In all evaluated scenarios with a blocker on one branch, independent authorized work remains eligible to continue.

## Assumptions

- WF-01 W0–W9 remains the project's canonical task workflow; Spec Kit governs SDD stage artifacts and does not create a competing execution gate sequence.
- For Skills IT, the required spec-driven workflow is GitHub Spec Kit SDD. Its installed integration determines the actual command names and stage guidance.
- Technical owners review stage outputs; the user is not expected to approve every technical stage.
- The existing orchestrator policy may already contain parts of this behavior. The implementation stage must verify and reconcile current project guidance and evaluations against this specification rather than assume all requirements are complete.
- This feature defines coordination behavior; it does not authorize publishing, deployment, external communication, or irreversible changes.
