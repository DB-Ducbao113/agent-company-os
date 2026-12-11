# Mobile automation implementation checklist

## Layer and tool selection

- Inventory existing local, component/widget, integration, Android instrumented, and iOS test targets. Choose by the behavior to prove, not by one favorite framework.
- Android instrumentation executes with Android framework access on devices or emulators; local tests do not establish the same platform behavior.
- iOS repositories may use XCTest, Swift Testing, and UI automation according to their installed Xcode setup. Reuse established targets and conventions; verify available APIs rather than replacing the stack by default.
- Flutter integration tests exercise the application on supported targets; keep their evidence distinct from native dialog, hardware, and external-service coverage.

## Deterministic execution

Give each test clear preconditions and independent data. Define whether to reset app state, preserve a logged-in session, or test migration intentionally. Wait for observable state with bounded timeouts; keep stable semantics/identifiers and avoid locale-dependent text when it is not the requirement. Control permission state, orientation, background/resume, network conditions, and device ownership for applicable cases.

Keep first-failure logs, screenshots/video or traces where supported, app/build ID, OS/device, seed/data version, and rerun context. A passing retry does not erase the original failure. Diagnose race, isolation, app defect and environment causes separately. Track quarantined coverage and its owner; do not reduce assertions or broaden retries simply to get green CI.

## Safety and handoff

Use test accounts and approved services; redact credentials and user data from artifacts. Record paid/device-farm use as a separate authorization boundary. Deliver run/reset/cleanup instructions and honest simulated-versus-real coverage to mobile QA. This harness role does not independently approve its own implementation as product acceptance.

## Official documentation

- [Android instrumented tests](https://developer.android.com/training/testing/instrumented-tests)
- [XCTest](https://developer.apple.com/documentation/xctest)
- [Flutter integration tests](https://docs.flutter.dev/testing/integration-tests)
