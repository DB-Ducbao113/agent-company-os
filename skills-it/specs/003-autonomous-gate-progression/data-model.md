# Data Model: Autonomous Gate Progression

This feature adds no application data model. It clarifies how existing workflow
records are used:

## Technical Stage

- **Input**: Reviewed artifact, assigned owner, and stage exit criteria.
- **Passing transition**: Record evidence and status PASS; automatically begin
  the next authorized stage.
- **Failure transition**: Record evidence, owner, `blockedAtStage`,
  `resumeStage`, and next action; re-coordinate the owning role.

## User Decision Checkpoint

- **Valid triggers**: Material unresolved product/architecture decision,
  user-owned acceptance, or authorization for a consequential action outside
  existing scope.
- **Required record**: Exact decision, impact, affected branch, owner, and
  resume action.
- **Validation**: Pause only dependent work; do not ask generic questions to
  approve technical transitions.

## Evaluation Scenario

- **Identity**: Unique orchestrator evaluation case ID.
- **Required evidence**: Prompt and expectations distinguish autonomous
  technical progression from user-owned checkpoints.
- **Validation**: JSON parses, IDs are unique, and coverage includes both
  passing gates and recoverable technical gaps.
