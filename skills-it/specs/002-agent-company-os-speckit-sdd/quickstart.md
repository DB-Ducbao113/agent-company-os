# Quickstart: Agent Company SDD Alignment

## Prerequisites

- Work from the `skills-it` repository root.
- Use the initialized Spec Kit Copilot integration and active feature pointer.
- Read `AGENTS.md`, WF-01, the active task card, and this feature's artifacts.

## BA handoff scenario

1. Review `skills/business-analyst/SKILL.md`.
2. Verify feature requirements are authored in the active Spec Kit feature
   artifacts and that generic project SDD templates are supporting documents
   only.
3. Verify incomplete setup or stages are handed back to the orchestrator as
   blockers rather than bypassed.
4. Review the BA evaluation cases for both required Spec Kit use and no generic
   SDD fallback.

## Role routing scenario

1. Review `docs/workflow/ROLE-CHAIN.md` and `ROUTING-MATRIX.md`.
2. Verify the orchestrator owns stage coordination/readiness, BA owns
   requirements quality/clarification, and implementation waits for reviewed
   required artifacts.
3. Verify WF-01 remains the only task execution workflow and no upstream
   repository edit is included.

## Static validation

- Parse `skills/business-analyst/evals/evals.json`.
- Verify evaluation identifiers are unique and required cases exist.
- Verify relative Markdown links in changed guidance resolve.
- Run `git diff --check`.
- Record behavior evaluation as not run unless a compatible harness is present.

## Expected outcome

The local role contracts consistently require Spec Kit for feature SDD, retain
WF-01 as canonical, and do not claim upstream changes.
