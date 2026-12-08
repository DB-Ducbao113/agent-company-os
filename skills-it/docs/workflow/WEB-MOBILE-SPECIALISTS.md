# Web and mobile specialist routing

These specialists attach to the canonical OS role chain; WF-01 is only a local work-unit checklist. They do not add
new gates or independently grant product acceptance. Select actual affected
platforms from repository evidence; do not dispatch all specialists by default.

| Trigger | Web owner | Mobile owner | Output and receiving owner |
| --- | --- | --- | --- |
| Latency, startup, rendering, memory or resource regression | [web-performance-engineer](../../skills/web-performance-engineer/SKILL.md) | [mobile-performance-engineer](../../skills/mobile-performance-engineer/SKILL.md) | Controlled baseline/profile and before/after evidence; fixes to frontend/backend/actual mobile implementation owner, acceptance to QA |
| Degraded service, outage, crash, ANR, hang or affected release cohort | [web-incident-responder](../../skills/web-incident-responder/SKILL.md) | [mobile-incident-responder](../../skills/mobile-incident-responder/SKILL.md) | Incident timeline, impact, evidence and mitigation options; actual implementation/security/release owners execute authorized changes |
| Keyboard, semantics, assistive technology, focus, text scaling or accessible interactions | [web-accessibility-auditor](../../skills/web-accessibility-auditor/SKILL.md) | [mobile-accessibility-auditor](../../skills/mobile-accessibility-auditor/SKILL.md) | Reproducible findings and manual/automated evidence; design/implementation fixes and independent QA verification |
| Test harness design, CI automation, unstable tests, fixtures or repeatability | [web-test-automation-engineer](../../skills/web-test-automation-engineer/SKILL.md) | [mobile-test-automation-engineer](../../skills/mobile-test-automation-engineer/SKILL.md) | Deterministic harness/fixture plan, diagnostics and run evidence; QA retains independent acceptance |

## Platform and ownership rules

- Web means the actual browser/application/service surface in scope, including a
  mobile browser or Flutter Web when browser behavior is the target.
- Mobile means the declared Android/iOS application framework and app build.
  Verify Flutter, native, React Native or other framework from the repository;
  use its existing tooling rather than introducing a replacement stack.
- Mobile QA owns platform-specific acceptance; general QA owns cross-layer
  product acceptance. Domain findings inform those decisions without replacing
  them. Implementation remains with Flutter or the recorded native/framework owner;
  the OS generic `developer` role can own native code when no narrower skill is installed.
- A backend root cause remains backend-owned even if symptoms appear on mobile.
  Shared incidents need a single incident owner and coordinated web/mobile evidence.
- Preserve source/build/device/version identity. Emulator/simulator, fixture,
  browser and physical-device results are distinct evidence classes.
- Automation does not establish accessibility compliance, real-device performance,
  or production recovery. Incident work does not grant store or production rights.
- Follow [worker guards](../../../workflow/WORKER-GUARDS.md) when dispatching work;
  a specialist's completion message does not grant its own gate PASS.
