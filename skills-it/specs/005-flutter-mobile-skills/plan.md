# Implementation Plan: Flutter Mobile Skills

**Branch**: `005-flutter-mobile-skills` | **Spec**: [spec.md](spec.md)
**Input**: Feature specification from `specs/005-flutter-mobile-skills/spec.md`

## Summary

Add two focused role skills to Skills IT: `flutter-developer` for implementation in existing Flutter/Dart projects, and `mobile-qa-engineer` for mobile test strategy and execution. Integrate both into canonical role ownership and orchestrator routing. Preserve the existing Spec Kit SDD workflow and generalist role boundaries; do not add app dependencies or change application code.

## Technical Context

**Language/Version**: Markdown and JSON; Dart/Flutter guidance is documentation only
**Primary Dependencies**: Existing Skills IT role files, routing documents, evaluation conventions, and Spec Kit scripts
**Storage**: No runtime storage
**Testing**: Validate skill frontmatter, evaluation JSON, internal links, routing/role-chain references, scope boundaries, and Spec Kit convergence
**Target Platform**: Skills IT repository; guidance targets Flutter mobile projects on their declared Android and/or iOS targets
**Project Type**: Agent skill documentation and orchestration configuration
**Performance Goals**: N/A
**Constraints**: Use the existing role and evaluation formats; do not prescribe a state-management, navigation, or plugin package; do not duplicate architecture, design, security, general QA, review, or release roles; do not imply device/emulator execution without evidence
**Scale/Scope**: Two skill definitions, two evaluation files, and minimal updates to the orchestrator and canonical routing documents

## Constitution Check

*GATE: Must pass before implementation. Re-check after implementation.*

- **SDD is mandatory**: this feature follows Specify → Clarify → Plan → Tasks → Analyze → Implement → Converge.
- **Role ownership remains explicit**: Flutter implementation and mobile testing have distinct specialists; existing cross-cutting roles retain their responsibilities.
- **Smallest complete change**: add only the two mobile capabilities needed for the current Flutter need; avoid new dependencies and unrelated role changes.
- **Evidence-based guidance**: align test layers and platform advice with Flutter documentation; distinguish recommendations from actions actually performed.
- **Scope**: documentation/configuration only; no Flutter app or Orca runtime changes.

**Gate result**: PASS. No constitution exception is required.

## Project Structure

### Documentation (this feature)

```text
specs/005-flutter-mobile-skills/
├── plan.md
├── research.md
├── quickstart.md
├── tasks.md
└── checklists/
    └── requirements.md
```

### Source of truth (repository root: `skills-it/`)

```text
skills/
├── flutter-developer/
│   ├── SKILL.md
│   └── evals/evals.json
└── mobile-qa-engineer/
    ├── SKILL.md
    └── evals/evals.json
skills/dev-orchestrator/SKILL.md
docs/workflow/ROLE-CHAIN.md
docs/workflow/ROUTING-MATRIX.md
```

**Structure decision**: follow the existing skill directory and evaluation layout. No data model or API contract is needed because the feature adds no runtime behavior or interfaces.

## Implementation Phases

1. Define the two skills and their focused evaluation cases using the existing conventions.
2. Add precise role ownership and routing for Flutter implementation and mobile QA, including handoffs and Flutter Web distinction.
3. Validate documentation structure, machine-readable evaluation data, links, route coverage, and feature convergence; update the task board and work log.

## Risks and Mitigations

| Risk | Mitigation |
|---|---|
| New skills overlap with existing generalist roles | Specify clear ownership, handoff conditions, and exclusions in both skill definitions and routing |
| Platform guidance is treated as a claim of actual device validation | Require the QA skill to report target, environment, commands, and evidence, and label unavailable device runs |
| Guidance over-prescribes a Flutter package or architecture | Follow the target repository's established choices and add dependencies only when requested/justified |

## Post-Implementation Constitution Check

To be completed during Converge after implementation and validation.
