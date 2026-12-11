# Mobile incident evidence and recovery checklist

## Intake and classification

Record app/build identifiers, source revision, signing/distribution variant where relevant, rollout fraction, device/OS, affected journey, time range/timezone, severity, and evidence source. Distinguish release regressions from pre-existing clusters and identify the denominator behind rates. Do not compare counts from unequal traffic windows as though they were equivalent rates.

## Diagnostic evidence

- Android: distinguish a crash from an ANR and preserve the relevant traces and main-thread context. Do not use a generic timeout as proof of a specific ANR cause.
- iOS: distinguish crash, memory-pressure termination, watchdog/hang, and other device events. Preserve the matching archive/symbol information and verify symbolication for the exact build; some diagnostic types require device evidence beyond a crash organizer.
- Framework code: correlate Dart/JavaScript/framework errors with native stack, plugin, SDK, lifecycle, and backend evidence where available. A shared timestamp is a clue, not proof of causation.
- Keep immutable originals under appropriate access controls and share only redacted excerpts. Maintain the evidence location/hash, collection time, and known gaps.

## Mitigation and closure

Before acting, record the authorized operation, owner, expected benefit, impact, rollback plan, stop condition, and recovery measurement. Check whether already-installed clients can receive the proposed mitigation; a store change may not immediately affect the whole fleet. Never clear user data or alter signing/store settings as a routine diagnostic step.

Confirm mitigation and final fix separately. Compare the agreed cohorts and time window, list reporting delay and unobserved users, and create reproducible regression coverage with QA. A post-incident review records contributing factors and prevention work without inventing a root cause.

## Official documentation

- [Android ANR diagnosis](https://developer.android.com/topic/performance/issues/anr)
- [Apple crash reports and device logs](https://developer.apple.com/documentation/xcode/diagnosing-issues-using-crash-reports-and-device-logs)

Use the target platform and installed tooling documentation for the exact diagnostic format and access path.
