# Web automation reliability checklist

## Plan and isolate

- Map each automated case to acceptance, expected outcome, risk, and suitable layer. Keep narrow unit/component checks out of expensive end-to-end flows when they prove the requirement adequately.
- Reuse the repository's runner/version and CI conventions. Establish authorized target URLs, services, accounts, test data, seed/reset, parallel-resource names, and cleanup responsibility.
- Isolate browser state and mutable test data per case as required. Explicitly declare mocks and their contract coverage; a mocked service is not verified live integration.

## Implement observable synchronization

- Prefer user-visible roles/names or explicit test IDs that express a stable contract. Avoid brittle DOM ancestry or coordinate assumptions where a supported semantic locator exists.
- Wait for actual readiness and expected state, including loading, error, retry, and completed network-driven transitions. Use runner-native auto-waiting/retrying assertions correctly; fixed sleeps should not disguise a missing readiness contract.
- Keep assertions independent from implementation internals. Include negative behavior, boundaries, and recovery from the agreed test plan.

## Diagnose and maintain

- Retain failing-attempt traces/screenshots, relevant console/network errors, environment/build/browser identities, and reproducible data references. Mask tokens, cookies, credentials, and personal information.
- Investigate whether a failure belongs to product behavior, synchronization, data isolation, environment, or harness. Compare isolated and parallel runs where relevant instead of only rerunning until green.
- Retain evidence across retries. A quarantine needs reason, owner, review/expiry, and reported coverage loss; do not delete or weaken tests to change pass rate.
- Exercise the intended CI configuration when available. Mark local-only, browser emulation, and unavailable targets distinctly; do not infer Safari/iOS/native behavior from Chromium or a resized viewport.

## Official references

- [Playwright best practices](https://playwright.dev/docs/best-practices): isolation, resilient tests, and debugging guidance.
- [Playwright Trace Viewer](https://playwright.dev/docs/trace-viewer): inspecting recorded failures and CI traces.

These are reference examples; keep the project's existing supported runner unless a change is justified and authorized. Verify syntax against its installed version.
