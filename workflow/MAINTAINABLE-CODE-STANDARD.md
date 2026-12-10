# Maintainable Code Standard

Applies to every project, stack, feature size, bug fix, migration, algorithm and UI integration. This is a reviewable delivery requirement, not a one-time cleanup phase. Read it with the project's own architecture and contracts; project-specific requirements may be stricter.

## Before changing code

1. Identify the current product branch, runtime entry point, callers, tests, public contracts and the source of truth. Compare relevant worktrees and uncommitted changes before proposing a merge or deletion.
2. Follow the existing architecture unless a verified defect warrants changing it. Use the codebase graph to narrow the search, then verify with actual source. Historical research, tests and branch names do not prove an implementation is active.
3. State what owns each responsibility, what depends on it, and the behavior and interfaces that must remain stable.

## Implementation rules

- Write for the next maintainer: descriptive identifiers, focused functions, cohesive modules and explicit units and data contracts. Prefer code a developer can understand without a separate explanation.
- Keep one authoritative implementation for each behavior. Put domain rules in domain modules, I/O and platform code behind adapters, and presentation logic in presentation modules. Point dependencies inward; avoid cycles, hidden globals, and unrelated feature imports.
- Design small public interfaces with injected dependencies where useful. Changes to one feature must not silently change another feature's state, data or metrics. Verify shared behavior through contract and neighbor-feature regression tests.
- Make extension and removal deliberate: adding a feature should normally add a bounded module and its integration point; removing one should have traceable callers, tests, persistence effects and feature flags. Do not introduce speculative abstractions.
- Keep comments sparse and short. Prefer **keywords or a brief reason** for surprising decisions, invariants, units or non-obvious constraints. Use full sentences only when necessary for correctness. Never paste a paper title, full citation, long algorithm exposition or a line-by-line paraphrase into code comments. Record research provenance and extended reasoning in a linked ADR/research document, with concise source identifiers only where useful in source.
- Treat compatibility code, persisted data, migrations, offline records, public APIs, native bridges and algorithm variants as live until their readers and purpose have been verified. Delete obsolete paths only after dependency tracing and a safe migration or retirement plan.

## Required change checks

| Check | Evidence for acceptance |
| --- | --- |
| Readability | A reviewer can identify owner, inputs, outputs, units, error paths and side effects from code and short comments. |
| Cohesion | Each changed component has a focused responsibility; no redundant active implementation or newly introduced dependency cycle. |
| Change isolation | Direct callers and affected neighboring features were inspected; contracts and data flows are preserved or explicitly versioned. |
| Correctness | Relevant characterization, unit, contract or integration tests ran; skipped tests and unverified device behavior are disclosed. |
| Retirement | Every deleted path has a verified caller and data/compatibility assessment; unknown references block deletion. |
| Handoff | Diff, validation commands, outstanding limitations and actual readiness for the next integration step are recorded. |

## Role ownership

- **Architect:** define ownership, dependency direction, interfaces and explicit source of truth; document decisions that affect replacement cost.
- **Developer:** inspect callers, make focused changes, remove verified obsolete paths, keep names and comments self-explanatory, and run relevant regression checks.
- **Code reviewer:** independently challenge coupling, duplicated owners, readability, comments, replaceability, import cycles, migration safety and test evidence. Reject unsupported claims that a codebase is fully clean or ready for UI integration.
- **Integration and QA:** verify actual contract compatibility and cross-feature behavior at the pinned revisions. Visual parity alone does not establish functional compatibility.

Do not mark an entire repository "clean" from test counts, file size, a linter result or a static graph alone. State the inspected scope, its revision, remaining risk and the exact acceptance condition for integration.
