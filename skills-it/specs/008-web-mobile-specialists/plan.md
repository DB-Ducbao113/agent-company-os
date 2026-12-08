# Plan: Web and mobile specialist skills

This is a content-authoring change with no application runtime or dependencies.
The user selected four specialist areas and explicitly requested mobile coverage.

## Ownership

- Web author: the four `web-*-engineer`, `web-incident-responder`, and
  `web-accessibility-auditor` directories named in the spec.
- Mobile author: corresponding four `mobile-*` specialist directories.
- Orchestrator: mobile QA compatibility, routing, handoffs, registry, and evidence.
- Independent reviewer: scope, specialist differentiation, source links, ownership,
  and unsupported verification claims; the reviewer does not approve their own work.

## Package contract

Each new directory contains `SKILL.md`, `references/checklist.md`, and
`evals/evals.json`. Frontmatter name equals directory name. Each suite names its
skill and has three unique cases with prompt, expected_output, files, and
observable expectations. No installation, account setup, or live test is implied.

## Routing contract

Choose web versus mobile from the actual target. For mixed workloads route both
only when both are affected; keep a combined acceptance owner in QA. Performance,
accessibility, automation, and incident artifacts attach to existing WF-01 stages.
Incident mitigation changes, app releases, and store operations remain subject to
their existing authorization and ownership boundaries.

## Validation

Run formal spec validation and both existing repository validators. Check all 8
packages and 24 scenarios, reference URLs and relative paths, English prose,
registration, routing links, and independent-review findings. Save scope and
actual checks in the task record; authored scenarios are not a model benchmark.
