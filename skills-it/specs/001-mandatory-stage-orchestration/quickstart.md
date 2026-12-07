# Quickstart: Mandatory Stage Orchestration

This guide validates the orchestration policy and its evidence. It does not
claim that an unavailable behavior benchmark was run.

## Prerequisites

- Work from the `skills-it` repository root.
- Spec Kit is initialized with the Copilot integration.
- Read `AGENTS.md`, `docs/workflow/README.md`, the active task card, and the
  feature artifacts before proceeding.

## Readiness scenario

1. Select a feature request with reviewed Spec Kit artifacts and a request with
   one required artifact missing.
2. Verify that only the request with complete, reviewed artifacts is marked
   ready for implementation.
3. Verify that the incomplete request records the missing stage and is not
   dispatched to implementation.

## Setup-blocker scenario

1. Assess a repository with Spec Kit missing or not initialized.
2. Verify a setup prerequisite, required authorization, owner, and next action
   are recorded.
3. Verify no generic SDD fallback or dependent implementation is started.
4. After setup is verified, confirm the work resumes at the next required
   Spec Kit stage.

## Interruption and handoff scenario

1. Block one stage and record evidence, owner, `blockedAtStage`,
   `resumeStage`, unblock condition, and `nextAction`.
2. Keep a separate task with no dependency on that blocker.
3. Verify the independent task remains eligible, and that resumption preserves
   passing artifacts rather than repeating them without cause.
4. Review the final handoff; ensure it distinguishes checks actually run from
   not-run/unverified checks and pending user acceptance.

## Static artifact checks

Run the repository's existing JSON, link, and evaluation-definition checks on
the changed files. At minimum, verify `skills/dev-orchestrator/evals/evals.json`
parses, evaluation identifiers are unique, and links in changed guidance resolve.
Run a behavior benchmark only if the repository provides its harness; otherwise
record it as not run.

## Expected outcome

All readiness, blocker, continuation, and handoff scenarios satisfy the feature
requirements. Any failure remains linked to its evidence and returns to the
owning stage; it is not reclassified as PASS.
