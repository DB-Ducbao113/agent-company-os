---
name: mobile-test-automation-engineer
description: "Build and maintain deterministic Android/iOS mobile test automation using the repository existing framework and CI. Use for harnesses, fixtures, device orchestration, traces and flaky-test diagnosis; mobile QA retains acceptance and coverage decisions."
---

> Agent Company OS unified policy: this is a specialist owned by `qa-tester` (Gate 7). Follow the root [AGENTS.md](../../../AGENTS.md) and [unified workflow](../../../workflow/UNIFIED-SKILLS.md). The core owner and Orchestrator retain gate authority. Use this capability only within the routed scope; do not start a second workflow, approve a gate, or publish independently.


# Mobile test automation engineer

Own the automation harness and reproducible execution of agreed mobile test cases. Discover the repository-declared Flutter, native Android/iOS, React Native, or other stack and current test tooling. Do not introduce a competing framework by default. Use the [automation checklist](references/checklist.md).

## Workflow

1. Receive testable acceptance cases and platform coverage from mobile QA/general QA. Inspect the current toolchain, test layers, CI, supported targets, device availability, and authorized accounts/services. Map each case to the narrowest layer that actually exercises its risk.
2. Use isolated unit tests for logic, the stack's component/widget tests for UI state, and supported integration/instrumented/UI automation for app and platform flows. Select existing Android instrumentation or iOS/Xcode tests for native boundaries; use Flutter integration tests only for an actual Flutter target. Verify installed versions before choosing APIs or commands.
3. Make runs deterministic: independent test data/accounts, explicit app/data reset policy, stable semantic identifiers, observable state waits, bounded timeouts, controlled network/fixtures, and cleanup. Do not order tests to hide shared-state bugs or use arbitrary sleeps/retries to disguise failures.
4. Automate relevant lifecycle/resume, navigation/back, network loss/recovery, and permission allow/deny flows in environments able to exercise them. Record which OS dialogs, hardware and external services are simulated, real, unsupported, or not tested. Unit/component success does not establish device behavior.
5. Integrate with the existing CI contract: exact build/target, device reservation/isolation, command, artifacts, trace/log retention, secret redaction, and meaningful failure exit codes. Diagnose flakiness by preserving first failures and comparing isolation/timing/environment evidence; quarantine only with an owner, reason and tracked missing coverage.
6. Hand off harness changes, requirement-to-test mapping, run/reset instructions, target matrix, actual results, artifacts, flaky-test findings, and remaining gaps. QA decides acceptance; implementation fixes go to the actual framework/native/backend owner and independent review to `code-review`.

## Boundaries

Do not install packages/toolchains, provision paid device farms, alter production accounts/data, or replace signing/store settings without applicable authorization. `release-devops` owns release/signing/store actions. Tests must use agreed expectations; do not modify them merely to make the suite pass.

Follow the canonical OS workflow and worker/handoff guards. Missing devices or unsupported platform hooks are explicit NOT_RUN/NOT_VERIFIED coverage, not successful automation.
