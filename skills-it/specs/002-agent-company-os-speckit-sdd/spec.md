# Feature Specification: Agent Company SDD Alignment

**Feature Branch**: `002-agent-company-os-speckit-sdd`

**Created**: 2026-12-07

**Status**: Draft

**Input**: User request to align the local Agent Company OS integration with the mandatory, stage-by-stage GitHub Spec Kit SDD policy; user chose local Skills IT changes only.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Create requirements through Spec Kit (Priority: P1)

As a user requesting a feature, I need the business analyst and orchestrator to use the project's Spec Kit SDD stages so requirements are reviewed and implementation does not proceed from a generic substitute.

**Why this priority**: Spec Kit SDD is a mandatory project rule; role guidance must not contradict it.

**Independent Test**: Review the business analyst contract and evaluation definitions; verify feature SDD work uses the active Spec Kit feature artifacts and cannot be completed by the generic SDD template alone.

**Acceptance Scenarios**:

1. **Given** a feature or implementation request, **When** the business analyst prepares requirements, **Then** the work is created or updated in the active Spec Kit feature artifacts and remains subject to the required stages and reviews.
2. **Given** Spec Kit setup or a required feature stage is missing, **When** the business analyst hands off, **Then** it records the missing prerequisite and does not treat a generic SDD template as a replacement.

---

### User Story 2 - Route SDD work through the unified role chain (Priority: P2)

As an orchestrator, I need role-chain and routing guidance to identify who owns the Spec Kit artifacts and readiness decision while retaining WF-01 as the single execution workflow.

**Why this priority**: Consistent role ownership prevents incomplete artifacts and competing gate sequences.

**Independent Test**: Review the role chain and routing matrix; verify they assign SDD requirement work, stage coordination, and readiness to the correct roles without duplicating WF-01.

**Acceptance Scenarios**:

1. **Given** an implementation request, **When** roles are routed, **Then** the orchestrator owns stage coordination/readiness and the business analyst owns requirements quality and clarification inputs.
2. **Given** a role handoff, **When** it records a SDD artifact, **Then** it links to the active Spec Kit artifacts and distinguishes supporting project documents from the required feature SDD.

### Edge Cases

- The project has a legacy product SDD template but no active Spec Kit feature: the generic template does not satisfy the feature readiness gate.
- A Spec Kit stage or its review is incomplete: dependent implementation remains blocked and the handoff identifies the owner and next action.
- Upstream Agent Company OS source differs from the local project policy: local changes remain scoped to Skills IT and do not modify or publish upstream content.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Business analyst guidance MUST require feature and implementation requirements to be authored or maintained in the active GitHub Spec Kit SDD artifacts.
- **FR-002**: Business analyst guidance MUST NOT present a generic SDD template as a substitute for any required Spec Kit stage or artifact.
- **FR-003**: The role chain MUST assign Spec Kit stage coordination and readiness to the orchestrator and requirements quality/clarification to the business analyst.
- **FR-004**: The routing matrix MUST make Spec Kit readiness a prerequisite to implementation routing while keeping WF-01 as the only canonical execution workflow.
- **FR-005**: Business analyst evaluation definitions MUST verify use of Spec Kit artifacts and rejection of generic SDD fallback for feature work.
- **FR-006**: Changes MUST remain within the local Skills IT integration; upstream Agent Company OS content, repository, and release state MUST remain unchanged.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: All feature/implementation SDD references in the business analyst contract point to Spec Kit as the required source and contain no generic-template fallback.
- **SC-002**: The role chain and routing matrix each state their Spec Kit responsibility/readiness relationship and preserve one canonical WF-01 workflow.
- **SC-003**: At least one business analyst evaluation checks Spec Kit artifact use and at least one checks that a generic SDD cannot bypass a missing Spec Kit stage.
- **SC-004**: All changed internal links resolve, and the evaluation JSON parses with unique case IDs.

## Assumptions

- The existing initialized Spec Kit Copilot integration and project constitution remain authoritative.
- The existing WF-01 workflow remains canonical; Spec Kit governs SDD artifacts and stage progression, not a second task workflow.
- Existing `docs/sdd` templates may remain as supporting project documentation, but cannot replace the required Spec Kit feature SDD.
- This request authorizes local Skills IT documentation and evaluation changes only; no upstream edits, publication, or release.
