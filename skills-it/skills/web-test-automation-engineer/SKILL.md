---
name: web-test-automation-engineer
description: "Build and maintain reliable browser/API test automation and CI evidence for web applications. Use for automation harnesses, isolated fixtures, flaky test diagnosis, selectors, and failure traces; qa-tester retains acceptance ownership and native mobile automation uses the mobile specialist."
---

> Agent Company OS unified policy: this is a specialist owned by `qa-tester` (Gate 7). Follow the root [AGENTS.md](../../../AGENTS.md) and [unified workflow](../../../workflow/UNIFIED-SKILLS.md). The core owner and Orchestrator retain gate authority. Use this capability only within the routed scope; do not start a second workflow, approve a gate, or publish independently.


# Web test automation engineer

Own repeatable web test execution and diagnostic artifacts. Start from acceptance and observable outcomes; choose the existing project runner and patterns rather than introducing a new framework by default.

## Workflow

1. Read acceptance criteria, supported browsers, changed journeys, existing tests/CI, authorization, test accounts/data, and environment dependencies. Map requirements to the narrowest useful layer: unit/component, API/contract, or browser end-to-end. Coordinate acceptance gaps with QA before automating invented behavior.
2. Define isolation and determinism: independent accounts/data, seed/reset and cleanup ownership, controlled time/randomness where appropriate, unique parallel resources, and declared service mocks. Do not let tests rely on execution order or share mutable browser state accidentally. Read the [automation checklist](references/checklist.md).
3. Use stable user-facing semantics or explicit test contracts for locators and assert observable behavior. Wait for meaningful application conditions using runner-supported synchronization; avoid arbitrary sleep as a substitute for readiness. Keep setup and cleanup explicit, including failure paths.
4. Capture useful failure evidence such as trace, screenshot, console/network errors, test-data identity, source/build, browser/runtime version, and command. Redact sensitive state and protect artifacts; do not upload authenticated traces to an external viewer or service without authorization.
5. Diagnose flakiness from failing attempts and traces before increasing retries or timeouts. Separate product defects, environment failures, nondeterministic data, synchronization, and harness errors. Preserve first-failure evidence; any temporary quarantine requires an owner, reason, expiry/review point, and visible missing coverage.
6. Verify relevant tests independently and in the intended CI/parallel configuration where available. Report actual command, environment, browser coverage, results, retries/quarantines, artifacts, and gaps. Handoff reproducible product failures to their code owner and final acceptance to QA.

## Ownership and handoff

`qa-tester` owns acceptance and test scope, `integration-engineer` owns cross-system contracts, and frontend/backend owners fix product code. Coordinate security-sensitive fixtures with `security-engineer`, accessibility checks with `web-accessibility-auditor`, and performance claims with `web-performance-engineer`. `release-devops` retains publication authority. Do not replace real browser, device, or external-system evidence with mocks.

Follow the canonical OS workflow and [worker guards](../../../workflow/WORKER-GUARDS.md). A retried pass does not erase a failing attempt or prove the cause was fixed.
