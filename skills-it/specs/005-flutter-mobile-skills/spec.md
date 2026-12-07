# Feature Specification: Essential Flutter Mobile Skills

**Feature Branch**: `005-flutter-mobile-skills`

**Created**: 2026-12-07

**Status**: Draft

**Input**: User needs essential mobile skills for current Flutter development.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Implement Flutter features (Priority: P1)

As a Flutter developer, I need a specialist skill that helps implement Dart and Flutter
features using the target repository's existing conventions and platform constraints.

**Why this priority**: This directly supports the user's current Flutter work and fills
the largest gap in the current web-focused skill set.

**Independent Test**: Review the Flutter developer skill and evals against a representative
feature task; the skill should inspect project conventions, preserve existing architecture,
and define focused implementation and validation steps.

**Acceptance Scenarios**:

1. **Given** a Flutter repository with existing state management and navigation, **When**
   a feature is assigned, **Then** the skill inspects the project configuration and follows
   established patterns instead of introducing a competing framework by default.
2. **Given** a feature that crosses Android and iOS behavior, **When** implementation is
   planned, **Then** the skill identifies platform-specific requirements and routes broad
   architecture, UX, backend, or security decisions to their existing owners.

---

### User Story 2 - Verify Flutter applications (Priority: P1)

As a team delivering Flutter apps, I need a mobile QA skill that selects appropriate test
layers and reports exactly which device, emulator, simulator, or fixture evidence was
collected.

**Why this priority**: Mobile behavior depends on lifecycle, permissions, platform
differences, and real-device constraints that general web QA instructions do not cover.

**Independent Test**: Review the mobile QA skill and evals against a Flutter feature with
normal, error, lifecycle, and platform-specific states; each expected check must map to
appropriate evidence and a truthful status.

**Acceptance Scenarios**:

1. **Given** a Flutter change with unit, widget, and integration tests, **When** QA validates
   it, **Then** checks are selected by acceptance risk and results distinguish local tests
   from emulator, simulator, and physical-device verification.
2. **Given** a flow involving app backgrounding, permissions, network loss, or platform
   back navigation, **When** those behaviors are in scope, **Then** the QA skill includes
   relevant allow/deny and recovery cases without claiming unrun device checks.

---

### User Story 3 - Route mobile work to the right roles (Priority: P2)

As an orchestrator, I need Flutter tasks to route to the new specialists while retaining
the existing architecture, UI/UX, security, code-review, and general QA roles.

**Why this priority**: Skills only help reliably when the dispatcher and canonical role
workflow can discover and assign them.

**Independent Test**: Review role-chain, routing matrix, dispatcher guidance, and links for
Flutter feature, mobile QA, security, and architecture cases.

**Acceptance Scenarios**:

1. **Given** a Flutter implementation task, **When** the orchestrator routes it, **Then**
   the Flutter developer owns Dart/Flutter implementation and the existing roles remain
   responsible for their established concerns.
2. **Given** a mobile task requiring device-level acceptance, **When** testing is assigned,
   **Then** mobile QA leads platform/device evidence while general QA remains available for
   cross-layer acceptance.

## Edge Cases

- The repository is not a Flutter project or its Flutter/Dart version cannot be established;
  inspect available evidence and report the limitation rather than assuming a toolchain.
- A feature requires a native plugin, platform channel, permission, signing, or build
  configuration change; identify the platform boundary and required owner before editing.
- Emulator/simulator or physical-device access is unavailable; report what was not verified
  and continue only with checks supported by the environment.
- A desired package, state-management library, router, or architecture is unspecified;
  follow existing project choices and do not add dependencies by default.
- A test passes in a fixture but app lifecycle, permission, or OS integration remains
  unverified; keep those evidence classes separate.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The skill library MUST add a `flutter-developer` specialist with actionable
  guidance for Dart/Flutter implementation, repository discovery, existing-pattern reuse,
  accessibility, platform boundaries, focused tests, and handoff.
- **FR-002**: The skill library MUST add a `mobile-qa-engineer` specialist with guidance
  for Flutter test layers, device/emulator/simulator evidence, lifecycle and permission
  cases, platform differences, and accurate reporting of unrun checks.
- **FR-003**: The new skills MUST defer generic architecture, product requirements,
  visual direction, backend contracts, security review, independent code review, and
  release ownership to the existing roles when those concerns are in scope.
- **FR-004**: The orchestrator, role chain, and routing matrix MUST make both specialists
  discoverable and define when Flutter implementation or mobile QA is routed to them.
- **FR-005**: Each new skill MUST include a valid Agent Skills frontmatter contract and
  an evaluation file with at least three distinct, observable regression cases.
- **FR-006**: This feature MUST remain a Skills IT guidance/evaluation change; it MUST NOT
  modify Flutter application code, install packages, change project toolchains, or claim
  emulator/device validation.
- **FR-007**: Security-sensitive mobile work MUST continue to route through the existing
  security reviewer and only cover repositories, devices, services, and test accounts
  authorized by the user.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Two new Flutter/mobile specialist skills exist, each with valid frontmatter,
  clear scope boundaries, handoff requirements, and at least three eval cases.
- **SC-002**: All new skill links resolve, and all relevant Flutter/mobile routing paths
  in the dispatcher, role chain, and routing matrix point to the correct skill.
- **SC-003**: Every eval file parses as JSON, uses the matching skill name, has unique
  case IDs, and covers the role's primary workflow plus a boundary or failure case.
- **SC-004**: No Flutter runtime, dependency, generated build, or user application
  configuration is changed as part of this feature.

## Assumptions

- The immediate target is Flutter/Dart app development; React Native and platform-native
  Swift/Kotlin app implementation are out of scope.
- Existing generic architect, UI/UX, backend, security, code-review, QA, and release skills
  remain the canonical owners of their respective concerns.
- The Skills IT workspace is the installation target; no global agent installation,
  external package installation, or publishing is authorized by this request.
