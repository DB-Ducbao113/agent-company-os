# Research: Autonomous Gate Progression

## Decision: Passing technical gates advance without user approval

- **Rationale**: The user has authorized the task; technical owners and the
  orchestrator are responsible for checking artifacts and determining technical
  PASS. Asking for PASS/REWORK/STOP at each stage creates a redundant gate.
- **Evidence**: `skills/dev-orchestrator/SKILL.md`,
  `docs/workflow/README.md`, `docs/workflow/ROLE-CHAIN.md`, and the repository
  constitution already state that user approval is not required for every
  technical stage.
- **Alternatives considered**: Ask the user to confirm each SDD/WF-01 stage;
  rejected because it contradicts the established policy and the user's
  request.

## Decision: Re-coordinate fixable gaps and continue independent work

- **Rationale**: When ownership and recovery are clear, the orchestrator should
  route the gap to its owner, preserve a resumable record, and proceed with
  unrelated authorized branches rather than ask the user for routine choices.
- **Evidence**: Existing dependency/recovery guidance in
  `skills/dev-orchestrator/SKILL.md` and `docs/workflow/README.md`.
- **Alternatives considered**: Stop the entire task or ask the user to choose an
  owner; rejected where the role chain and routing matrix already identify the
  owner.

## Decision: Retain true user checkpoints

- **Rationale**: Material product/architecture choices, user-owned acceptance,
  visual direction, and actions outside granted authority remain the user's
  decision.
- **Evidence**: `skills/dev-orchestrator/SKILL.md`,
  `skills/ui-ux-designer/SKILL.md`, `skills/docs-release-engineer/SKILL.md`,
  and existing eval cases for visual direction and setup authorization.
- **Alternatives considered**: Auto-decide or release in these cases; rejected
  because it would exceed user authority.

## Unresolved research items

None. The change is limited to guidance and evaluation definitions.
