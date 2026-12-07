# Data Model: Mandatory Stage Orchestration

This feature adds no application database or runtime data model. The following
records describe the minimum information workflow guidance must preserve.

## Work Item

Represents one bounded unit of work.

- **Identity**: Stable task identifier.
- **Required fields**: Objective, owner/role, scope, dependencies, status,
  current stage, acceptance criteria, check plan, and next action.
- **Validation**: A task cannot become implementation-ready while required
  dependencies, SDD stages, acceptance criteria, or checks are incomplete.

## SDD Stage Record

Represents one Spec Kit stage for a feature.

- **Required fields**: Stage name, input, output artifact and version,
  owner/reviewer, dependency, status, exit criteria/result, and next action.
- **Lifecycle**: Pending → in progress → reviewed/pass, or blocked/failed/stale.
- **Validation**: A later stage cannot be treated as ready until the current
  stage output is reviewed against its exit criteria.
- **Invalidation**: Changing an upstream artifact marks affected downstream
  artifacts stale until reviewed again.

## Dependency

Represents a prerequisite between work items or stages.

- **Required fields**: Source, prerequisite, and prerequisite status/evidence.
- **Validation**: A blocked prerequisite blocks dependent work only; unrelated
  authorized work remains independently eligible.

## Blocker Checkpoint

Represents a resumable pause.

- **Required fields**: Blocker and evidence, owner, `blockedAtStage`,
  `resumeStage`, condition for unblocking, and concrete `nextAction`.
- **Lifecycle**: Blocked → unblocked → resumed at the recorded stage.
- **Validation**: Preserve valid completed artifacts and checks; do not replace
  unknown or unrun results with PASS.

## Check Evidence

Represents one acceptance or quality check.

- **Required fields**: Check identifier, requirement/acceptance source, action,
  expected result, actual result, evidence reference, and status.
- **Statuses**: At minimum distinguish pass, fail, blocked, not run, and not
  verified.
- **Validation**: Reported PASS requires evidence from the final source and
  environment relevant to that check.
