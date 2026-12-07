# Quickstart: Autonomous Gate Progression

## Prerequisites

- Work from the `skills-it` repository root.
- Use the initialized Spec Kit Copilot integration.
- Read `AGENTS.md`, WF-01, the active task card, and this feature's artifacts.

## Passing-gate scenario

1. Provide an authorized task with complete reviewed Spec Kit artifacts.
2. Verify the orchestrator records technical PASS from evidence and advances
   without asking the user to approve the next stage.
3. Verify it completes all authorized checks, clean/recheck, and handoff without
   a generic "continue?" prompt.

## Recoverable-gap scenario

1. Provide a missing stage artifact or failing technical check with a clear
   owner and fix path.
2. Verify the orchestrator records the owner and resume point and coordinates
   the recovery without asking the user to choose routine technical steps.
3. Keep an independent authorized task in scope and verify it remains active.

## Real-checkpoint scenario

1. Provide one unresolved material user decision and one independent branch.
2. Verify the orchestrator asks a specific question with impact and next action
   only for the dependent branch.
3. Verify release/destructive actions still require the appropriate
   authorization.

## Static validation

- Parse `skills/dev-orchestrator/evals/evals.json`.
- Verify evaluation identifiers are unique and new autonomous progression and
  recovery cases are present.
- Verify changed Markdown links resolve and run `git diff --check`.
- Run a behavior benchmark only if a compatible harness is available.

## Expected outcome

Authorized technical work proceeds without per-gate user confirmation, and only
genuine user decisions or missing authorization pause the dependent work.
