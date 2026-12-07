# Feature Specification: Autonomous Gate Progression

**Feature Branch**: `003-autonomous-gate-progression`

**Created**: 2026-12-07

**Status**: Draft

**Input**: User request to have the orchestrator follow Spec Driven Development and coordinate through technical gates without waiting for user decisions at each gate.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Continue automatically after technical gates (Priority: P1)

As a user who has authorized a task, I need the orchestrator to advance through passing Spec Kit and WF-01 technical stages without asking me to approve each one.

**Why this priority**: Requiring repeated user decisions for routine checks interrupts work the user already authorized.

**Independent Test**: Provide a clear task with reviewed SDD, no unresolved user checkpoint, and passing stage outputs; verify the orchestrator records the evidence and continues without asking for PASS/REWORK/STOP.

**Acceptance Scenarios**:

1. **Given** a required stage meets its exit criteria, **When** its owner reports evidence, **Then** the orchestrator records technical PASS and starts the next authorized stage without asking the user to approve the transition.
2. **Given** implementation and required checks pass, **When** no user-owned acceptance or release decision remains, **Then** the orchestrator completes clean/recheck and handoff without asking whether to continue.

---

### User Story 2 - Resolve technical gaps by re-coordinating (Priority: P2)

As a user, I need the orchestrator to route fixable technical gaps back to their owners and continue safe independent work rather than pausing for me to choose routine next steps.

**Why this priority**: Technical ownership and known recovery paths belong to the workflow, not repeated user approval.

**Independent Test**: Introduce a missing SDD artifact or failing technical check with an identifiable owner and no material product decision; verify the orchestrator assigns the recovery, records the checkpoint, and continues independent authorized work without asking the user to select an owner.

**Acceptance Scenarios**:

1. **Given** a technical artifact is missing or a check fails, **When** the owner and recovery path are identifiable within scope, **Then** the orchestrator re-coordinates that owner, records evidence and resume stage, and does not ask for routine approval.
2. **Given** one dependency is blocked, **When** another authorized branch is independent, **Then** the orchestrator continues that branch.

### User Story 3 - Pause only for a real user decision (Priority: P3)

As a user, I need the orchestrator to ask only when a material choice or authorization is mine, and to state exactly what decision blocks further work.

**Why this priority**: Genuine product choices and consequential actions require user authority, while routine technical progress does not.

**Independent Test**: Provide a task with one unresolved material product decision and one independent technical branch; verify only the decision-dependent branch pauses and the question describes the choice and impact.

**Acceptance Scenarios**:

1. **Given** an unresolved material product/architecture choice, required user acceptance, or consequential action outside granted authority, **When** it blocks work, **Then** the orchestrator asks one specific question and records the blocked branch and resume action.
2. **Given** no such checkpoint exists, **When** the orchestrator reaches a technical gate, **Then** it does not ask the user to approve routine stage progression.

### Edge Cases

- An SDD stage fails its exit criteria but has a clear owner and fix: re-coordinate; do not ask the user to approve the repair.
- A tool, permission, or environment is missing: continue safe independent work and ask only if obtaining the missing capability requires authorization.
- A role agent is unavailable: the orchestrator performs the work itself when authorized and capable, or records a concrete blocker; it does not stop with a dispatch plan alone.
- A visual direction or product behavior has multiple materially different interpretations: pause only for that decision while independent work continues.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: After a required Spec Kit or WF-01 technical stage meets its exit criteria, the orchestrator MUST record the evidence and proceed to the next authorized stage without requesting user approval for the transition.
- **FR-002**: When a technical gap has an identifiable owner and an in-scope recovery path, the orchestrator MUST re-coordinate the owner and continue without asking the user to choose routine technical steps.
- **FR-003**: A blocker MUST pause only dependent work; independent authorized work MUST continue.
- **FR-004**: The orchestrator MUST ask the user only for material unresolved product/architecture decisions, user-owned acceptance, or authorization for actions outside granted authority.
- **FR-005**: A user question MUST identify the exact decision, impact, affected branch, and resume action; it MUST NOT be a generic request to approve a technical gate or continue work already authorized.
- **FR-006**: If a delegated role/tool is unavailable, the orchestrator MUST perform in-scope work itself when authorized and capable, or record a specific blocker and next action rather than stopping at a plan/dispatch.
- **FR-007**: Guidance and evaluations MUST preserve distinctions between technical PASS, user acceptance, unrun checks, and authorized release actions.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Every evaluation case with passing technical gates and no user-owned checkpoint advances without a user-approval question.
- **SC-002**: Every evaluation case with a fixable technical gap routes recovery to an owner and continues independent work without asking the user to select routine steps.
- **SC-003**: Every evaluation case containing a genuine user checkpoint asks a specific decision question and pauses only dependent work.
- **SC-004**: All new policy statements and evaluation cases distinguish technical gate transitions from product acceptance and consequential-action authorization.

## Assumptions

- The user has authorized the task's stated implementation scope; this does not authorize release, publication, deployment, destructive actions, or unrelated work.
- Spec Kit remains the mandatory feature SDD workflow, and WF-01 remains the single canonical task workflow.
- Technical role owners and the orchestrator may determine technical PASS from evidence without user approval.
- Existing visual-direction approval and user-owned product acceptance remain valid decision checkpoints when applicable.
- Changes are limited to the local Skills IT integration; upstream Agent Company OS remains untouched.
