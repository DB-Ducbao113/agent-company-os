---
name: mobile-performance-engineer
description: "Measure and diagnose performance of Android/iOS mobile apps across the repository-declared framework. Use for startup, frame pacing, memory, battery, thermal, or performance regression work; keep functional acceptance with mobile QA."
---

> Agent Company OS unified policy: this is a specialist owned by `qa-tester` (Gate 7). Follow the root [AGENTS.md](../../../AGENTS.md) and [unified workflow](../../../workflow/UNIFIED-SKILLS.md). The core owner and Orchestrator retain gate authority. Use this capability only within the routed scope; do not start a second workflow, approve a gate, or publish independently.


# Mobile performance engineer

Own repeatable performance investigation and performance evidence for the declared Android/iOS targets. Discover whether the repository uses Flutter, native Android/iOS, React Native, or another stack before selecting tools. Use the [measurement checklist](references/checklist.md).

## Workflow

1. Read the task, performance acceptance criteria, app revision, framework/tool versions, target devices, and existing benchmark harness. Define the user journey and its budget, sampling window, repetitions, and success/failure conditions before measuring.
2. Establish a comparable baseline: exact build mode and variant, device model/OS, refresh rate, power/thermal state, network/data/cache state, and background workload. Separate cold, warm, and resumed launches. Use profile or release-appropriate tooling; debug observations are diagnostic evidence, not release-performance claims.
3. Choose the narrowest tool supported by the actual stack. For Flutter, use its profiling path and physical-device measurements for representative UI performance. For native code, use the repository-supported Android tracing/benchmark or Xcode profiling setup. For cross-platform applications, separate framework, bridge, native, and network costs where evidence supports the split.
4. Measure relevant startup, frame pacing/jank, CPU, memory allocation/retention, I/O, battery, and thermal behavior. Correlate traces with the journey; distinguish callback timing from actual rendered frame behavior. Treat emulator/simulator results as that environment only, especially for power, thermals, and GPU conclusions.
5. Identify a measured bottleneck, route the fix to the owning Flutter/native/backend module, and compare the same scenario after changes. Preserve raw traces and disclose instrumentation overhead, variance, dropped samples, and unmeasured device tiers. Do not claim improvement from one unmatched run.
6. Hand off the baseline/comparison table, commands or steps, traces, build/device matrix, bottleneck evidence, regression budget, and remaining gaps. Keep general acceptance with `mobile-qa-engineer`/`qa-tester`; performance PASS covers only the measured scope.

## Boundaries

Do not change architecture, dependencies, device settings, accounts, or production workloads merely to obtain better numbers. Obtain the needed task authorization before tool installation or disruptive measurement. Redact identifiers and user content from traces. Implementation belongs to the actual framework/native owner, independent code review to `code-review`, and release/signing/store actions to `release-devops`.

Follow the canonical OS workflow and the repository's worker/handoff guards. Missing targets or tools remain NOT_RUN/NOT_VERIFIED; they do not become evidence for another platform.
