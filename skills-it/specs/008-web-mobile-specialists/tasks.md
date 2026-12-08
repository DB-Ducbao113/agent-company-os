# Tasks: Web and mobile specialist skills

- [x] T001 Record scope, requirements, ownership, package contract and check plan.
- [x] T002 Author four web specialist packages and twelve scenarios.
- [x] T003 Author four mobile specialist packages and twelve scenarios.
- [x] T004 Integrate role selection, handoffs, catalog, marketplace, and mobile QA.
- [x] T005 Independently review specialist boundaries and run final integrity checks.
- [x] T006 Record evidence, clean changes, publish to main and verify remote CI.

T002 and T003 have disjoint file ownership and can run in parallel. T004 waits for
stable package names. T005 uses final source; fixes return to the owning author.
T006 follows successful checks. No runtime, device, compliance, or agent-behavior
benchmark PASS is inferred from content checks.

Current stage: W9 complete. Implementation 15e5502f66917cd933d1f4cfa05e47f0df073846 was published to main; remote hash matched and GitHub CI completed successfully. No remaining task dependency or user decision.
