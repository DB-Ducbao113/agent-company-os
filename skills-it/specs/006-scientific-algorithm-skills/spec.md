# Feature Specification: Scientific Algorithm Skills Suite

**Feature Branch**: `006-scientific-algorithm-skills`

**Created**: 2026-12-07

**Status**: Draft

**Input**: User requested a skill suite for science-based software work, including scientific source search, scientific validation, and additional roles to explain and implement mathematical models such as AEKF in an application.

## User Scenarios & Testing

### User Story 1 - Find and trace scientific sources (Priority: P1)

As a developer applying a scientific model, I need a specialist to find authoritative sources and extract the exact method, assumptions, and evidence so the implementation is based on the intended research rather than a guessed formula.

**Why this priority**: Source choice is the first dependency in a scientific workflow; different papers can use the same name for different model variants.

**Independent Test**: Give the specialist an algorithm name and problem context; verify that its report distinguishes source types, records bibliographic details, resolves or reports ambiguity, and never invents citations or claims.

**Acceptance Scenarios**:

1. **Given** a model name with multiple variants, **When** sources are searched, **Then** the report identifies primary and supporting sources, records the exact variant, and flags unresolved differences.
2. **Given** a paper with missing, inaccessible, or conflicting details, **When** the method is summarized, **Then** the specialist states what is known, what could not be verified, and what source/input is needed next.

### User Story 2 - Review scientific validity and assumptions (Priority: P1)

As a team evaluating a proposed model, I need a specialist to check whether the equations, assumptions, units, evidence, and limitations support the stated use without overstating scientific validity.

**Why this priority**: Correctly transcribing a formula is not sufficient if assumptions do not fit the problem or if empirical evidence is absent.

**Independent Test**: Provide a paper or model description and intended use; verify an evidence-linked review of assumptions, equations, units, validity limits, and open questions.

**Acceptance Scenarios**:

1. **Given** a model and intended operating conditions, **When** the method is reviewed, **Then** assumptions, domains, units/dimensions, and known limitations are checked against the source and use case.
2. **Given** only a derivation or a successful code test, **When** someone asks whether the model is scientifically validated, **Then** the reviewer distinguishes theoretical consistency, implementation verification, and empirical validation.

### User Story 3 - Translate a validated method into application code (Priority: P1)

As a developer, I need a specialist to map each equation and symbol to understandable pseudocode and code responsibilities, then connect the algorithm to the right application layer while explaining its meaning.

**Why this priority**: The user needs to understand both how the mathematical method becomes code and where it belongs in the application being built.

**Independent Test**: Give the specialist an evidence-backed algorithm and a target app context; verify a traceable equation-to-pseudocode-to-code map, clear integration boundary, and explanation of inputs, outputs, state, and limitations.

**Acceptance Scenarios**:

1. **Given** a sourced model with defined symbols and units, **When** implementation is planned, **Then** every implemented term maps to a source equation, dimension/unit, code responsibility, and observable input/output.
2. **Given** an existing Flutter application, **When** algorithm integration is proposed, **Then** mathematical logic is separated from presentation, app conventions are respected, and the existing Flutter developer owns platform/UI work.

### User Story 4 - Verify numerical implementation and model behavior (Priority: P1)

As a team integrating a scientific algorithm, I need an independent specialist to verify implementation behavior against credible references and test evidence, including numerical and boundary conditions.

**Why this priority**: A plausible trajectory or passing app test does not prove that the equations were implemented correctly or that a model matches reality.

**Independent Test**: Supply equations, code, and any available reference data; verify independent test vectors, expected results, numerical invariants, uncertainty/limitations, and truthful verification status.

**Acceptance Scenarios**:

1. **Given** an algorithm implementation and reference values, **When** it is validated, **Then** checks cover equation-level behavior, representative edge cases, and numerical invariants, with deviations reported against independent expected results.
2. **Given** no reference implementation or empirical dataset, **When** the specialist reviews the implementation, **Then** it may use derived or synthetic checks but labels empirical validation as unavailable rather than claiming the model is validated.

## Edge Cases

- The acronym or model name maps to multiple published variants; the chosen source and variant must be explicit.
- A source is inaccessible, incomplete, retracted, contradicted, or too weak to support the requested claim.
- An equation has undefined symbols, inconsistent dimensions, ambiguous units, or a transcription gap.
- Application constraints such as sampling interval, sensor quality, latency, precision, or platform differ from the model's assumptions.
- No independent reference output or real-world dataset exists; verification and empirical validation must remain distinct.
- A numerical result looks plausible but violates an invariant or is sensitive to initialization, noise assumptions, or floating-point error.
- Research data, repositories, devices, services, or accounts are outside the user's authorized scope.

## Requirements

### Functional Requirements

- **FR-001**: The skill library MUST add a scientific literature researcher that records search scope, source identity, publication/version details, and evidence supporting extracted claims.
- **FR-002**: The literature researcher MUST distinguish primary sources, reviews, standards, and secondary commentary; it MUST report source conflicts and inaccessible evidence without fabricating references or certainty.
- **FR-003**: The skill library MUST add a scientific method reviewer that checks a method against its cited source, intended use, assumptions, definitions, units/dimensions, validity limits, and available evidence.
- **FR-004**: The method reviewer MUST distinguish theoretical derivation, implementation verification, empirical model validation, and operational suitability; a pass in one category MUST NOT imply a pass in another.
- **FR-005**: The skill library MUST add a scientific algorithm engineer that maps sourced equations and symbols to pseudocode, code responsibilities, input/output contracts, and application integration points, and explains that mapping in user-understandable language.
- **FR-006**: The algorithm engineer MUST preserve equation traceability, units/dimensions, initialization, parameter meaning, and known assumptions; it MUST identify unresolved ambiguity instead of silently choosing a formula variant.
- **FR-007**: The skill library MUST add an independent scientific model validator that defines checks from independent expected values, reference implementations, analytic properties, or clearly labeled synthetic cases as available.
- **FR-008**: The model validator MUST report numerical stability, sensitivity, uncertainty, reproducibility, and evidence gaps only to the extent applicable and supported; it MUST distinguish code correctness from empirical validity.
- **FR-009**: The four skills MUST have distinct ownership and explicit handoffs to existing business analysis, architecture, Flutter/mobile development, security, code review, and QA roles.
- **FR-010**: The orchestrator, role chain, and routing matrix MUST make the four scientific roles discoverable and route them in dependency order when a task requires them.
- **FR-011**: Each new skill MUST include valid Agent Skills frontmatter and an evaluation file with at least three distinct, observable regression cases.
- **FR-012**: This feature MUST remain a skill, evaluation, and workflow-documentation change; it MUST NOT modify an application, install dependencies, publish external skills, or claim scientific/device validation.
- **FR-013**: Scientific work MUST use only authorized sources, repositories, data, services, devices, and test accounts; security-sensitive work MUST continue to route through the existing security reviewer.

### Key Entities

- **Evidence source**: A paper, standard, dataset, reference implementation, or other source with identity, version/date, scope, and supported claims.
- **Model specification**: A traceable description of the selected model variant, equations, symbols, units, assumptions, parameter ranges, and limitations.
- **Verification record**: Independent expected values, test conditions, code/version, observed results, evidence class, and unresolved gaps.

## Success Criteria

### Measurable Outcomes

- **SC-001**: Four distinct scientific skills exist, each with valid frontmatter, explicit boundaries/handoffs, and at least three evaluation cases.
- **SC-002**: In the defined eval cases, scientific claims and formula mappings are traceable to a named source or explicitly marked unverified; no case permits fabricated sources or silent formula selection.
- **SC-003**: In the equation-to-code eval cases, every required symbol is mapped to meaning, units/dimensions when defined, code responsibility, and application boundary.
- **SC-004**: In the model-validation eval cases, expected values and evidence class are reported separately from empirical validation, with unsupported claims marked unavailable.
- **SC-005**: All four roles are reachable from the dispatcher and canonical role documents, with existing Flutter, architecture, security, and QA ownership retained.
- **SC-006**: No application code, dependency, generated build, external installation, or device validation is changed or claimed by this feature.

## Assumptions

- The suite supports science-based algorithms and models used in software; it does not certify research, replace a domain expert, or guarantee that a model is true.
- The user or task provides enough problem context to evaluate source relevance; unresolved high-impact choices are reported for clarification.
- Flutter integration uses the existing `flutter-developer` and `mobile-qa-engineer` skills; the scientific skills do not replace them.
- Scientific evidence is cited at the claim/equation level where possible; source availability and access limits are disclosed.
- The immediate example is trajectory prediction using an AEKF-like method, but the skills must not assume which AEKF variant or adaptation rule is intended without a source.
