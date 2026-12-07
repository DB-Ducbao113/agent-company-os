# Research: Mandatory Stage Orchestration

## Decision: Keep Spec Kit SDD as the required feature workflow

- **Rationale**: The user explicitly clarified that Spec Kit is mandatory, not
  conditional on whether a repository already has it. The orchestrator policy
  already records the no-fallback and setup-prerequisite requirements.
- **Evidence**: `skills/dev-orchestrator/SKILL.md`, `AGENTS.md`,
  `docs/workflow/README.md`, and the initialized Spec Kit Copilot stage skills.
- **Alternatives considered**: Use generic SDD when Spec Kit is absent; rejected
  because it contradicts the user's explicit requirement.

## Decision: Keep WF-01 as the single execution workflow

- **Rationale**: WF-01 owns task state, dependencies, blockers, checks, clean,
  and handoff, while Spec Kit owns feature SDD artifacts and stage progression.
  A second gate sequence would create conflicting status and approval rules.
- **Evidence**: `docs/workflow/README.md`, `docs/workflow/_TASK_TEMPLATE.md`,
  and `skills/dev-orchestrator/SKILL.md`.
- **Alternatives considered**: Add a second orchestration workflow; rejected
  because the current repository guidance explicitly requires one canonical
  workflow.

## Decision: Review stage artifacts and continue from durable checkpoints

- **Rationale**: The user's continuity requirement and existing WF-01 recovery
  contract require that incomplete stages be repaired or resumed, not treated
  as complete or abandoned. Independent work may proceed only when it does not
  depend on the blocked branch.
- **Evidence**: `skills/dev-orchestrator/SKILL.md`,
  `docs/workflow/_TASK_TEMPLATE.md`, and current task board/log conventions.
- **Alternatives considered**: Stop the whole task on any blocker or repeat all
  stages after interruption; rejected because each loses independent progress
  or valid evidence.

## Unresolved research items

None. The feature does not introduce a new runtime dependency, data store,
external interface, or technology choice.
