# Implementation Plan: Scientific Algorithm Skills Suite

**Branch**: `006-scientific-algorithm-skills` | **Date**: 2026-12-07 | **Spec**: [spec.md](spec.md)
**Input**: Feature specification from `specs/006-scientific-algorithm-skills/spec.md`

## Summary

Create four narrowly owned roles that cover the science-to-software path: `scientific-literature-researcher` finds and traces evidence; `scientific-method-reviewer` evaluates the method and assumptions; `scientific-algorithm-engineer` maps equations into explained code and application boundaries; `scientific-model-validator` independently checks numerical implementation and evidence. Add eval cases and route the roles through Skills IT without changing runtime application code or replacing existing Flutter, architecture, security, and QA roles.

## Technical Context

**Language/Version**: Markdown and JSON; algorithm guidance is documentation only
**Primary Dependencies**: Existing Skills IT skill, eval, dispatcher, role-chain, routing-matrix, and Spec Kit conventions
**Storage**: No runtime storage
**Testing**: Parse eval JSON; validate skill frontmatter, IDs, internal links, role routing, requirements coverage, task format, and whitespace; behavior benchmark only if a compatible runner exists
**Target Platform**: Skills IT repository
**Project Type**: Agent skill documentation and orchestration configuration
**Performance Goals**: N/A
**Constraints**: Do not invent equations/citations; maintain source-to-claim traceability; separate method review, code verification, and empirical validation; do not install external skills or edit app code/dependencies
**Scale/Scope**: Four skills with four evaluation cases each; update dispatcher and canonical role documents; add Spec Kit artifacts and WF-01 task records

## Constitution Check

*GATE: Must pass before implementation. Re-check after implementation.*

- **Spec Kit SDD is mandatory**: this feature follows Specify → Clarify → Plan → Tasks → Analyze → Implement → Converge.
- **Evidence precedence**: distinguish source-backed claims, assumptions, derived results, implementation behavior, empirical evidence, and unknowns.
- **Continuity and role ownership**: define a handoff from literature to method review to implementation to independent model validation; route app integration through existing roles.
- **Scope**: documentation, evals, and orchestration only; no application, dependency, installation, or external publishing changes.
- **Authorization**: use only sources, data, repositories, devices, services, and accounts authorized for the task.

**Gate result**: PASS. No constitution exception is required.

## Project Structure

### Documentation (this feature)

```text
specs/006-scientific-algorithm-skills/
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
├── scientific-literature-researcher/
│   ├── SKILL.md
│   └── evals/evals.json
├── scientific-method-reviewer/
│   ├── SKILL.md
│   └── evals/evals.json
├── scientific-algorithm-engineer/
│   ├── SKILL.md
│   └── evals/evals.json
└── scientific-model-validator/
    ├── SKILL.md
    └── evals/evals.json
skills/dev-orchestrator/SKILL.md
docs/workflow/ROLE-CHAIN.md
docs/workflow/ROUTING-MATRIX.md
```

**Structure decision**: follow the existing skill directory and `evals/evals.json` format. No data model, API contract, app module, or runtime dependency is needed; the SDD's evidence/model/verification records are conceptual workflow artifacts.

## Implementation Phases

1. Define research and method-review roles with non-overlapping outputs.
2. Define equation-to-code and independent-validation roles with explicit transfer of evidence and test expectations.
3. Integrate discovery, dependencies, and handoffs into the dispatcher, role chain, and routing matrix.
4. Validate skills/evals/links/routing against the feature requirements; update task card, board, execution log, and fingerprint.

## Risks and Mitigations

| Risk | Mitigation |
|---|---|
| An acronym or equation has multiple published variants | Require exact source/version and mark unresolved differences; do not silently select a variant |
| Code correctness is mistaken for scientific validity | Separate method review, implementation verification, empirical model validation, and operational suitability in role outputs and evals |
| Scientific claims or citations are fabricated or overconfident | Require claim-level evidence and explicit unknowns; eval cases include missing/conflicting sources |
| New skills overlap with existing roles | Define owner, exclusion, and handoff for each stage; Flutter app integration stays with `flutter-developer` |
| No reference implementation or real data is available | Permit analytic/synthetic checks when justified and label empirical validation unavailable |

## Post-Implementation Constitution Check

**Gate result**: PASS after implementation and final static validation. All five constitution principles remain satisfied: Spec Kit stage traceability is complete; evidence and verification classes remain distinct; role handoffs preserve continuity; changes stay within documentation/eval/routing scope; and no unauthorized sources, data, devices, or services were used. No exception or convergence task is required.
