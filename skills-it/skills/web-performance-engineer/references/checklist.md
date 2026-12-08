# Web performance measurement checklist

## Define a comparable experiment

- Record the question, user journey, source/build ID, target browser/device class, representative data volume, and the acceptance budget and statistic. Distinguish browser rendering from server latency and system capacity.
- Declare cold/warm cache and session state separately. Keep viewport, DPR, browser version, CPU/network conditions, and background workload stable; record deviations rather than combining unlike samples.
- Repeat a fixed protocol, retain raw samples, and report distribution and variability. A single best run does not demonstrate a regression is fixed.

## Investigate and verify

- Record the actual loading or interaction sequence. Connect a suspected bottleneck to trace events and relevant code/resource/service evidence; distinguish correlation from a demonstrated cause.
- Inspect resource loading, main-thread tasks, layout/paint work, frames, and memory where the selected tooling exposes them. A callback interval alone is not a GPU timing measurement.
- Compare baseline and candidate under equivalent conditions. Verify the improvement preserves behavior and does not move cost to another journey or target.
- Separate synthetic lab findings from field data. State consent/privacy and collection scope for user telemetry; do not copy raw tokens, personal data, or authenticated payloads into the report.
- For a load study, establish owner authorization, traffic limits, abort thresholds, affected dependencies, and recovery before issuing traffic. Retain an explicit NOT_RUN result when the safe environment is unavailable.

## Handoff evidence

Provide protocol/configuration, commands or steps, raw samples/trace paths, before/after statistics, budget comparison, code owner, limitations, and the next verification action. A browser lab run does not certify another device, production population, or service capacity.

## Official references

- [Chrome DevTools runtime performance](https://developer.chrome.com/docs/devtools/performance): browser trace collection and investigation.
- [Web Vitals](https://web.dev/articles/vitals): field and lab measurement roles and their limits.

Verify documentation against the project's actual browser/tool versions before selecting APIs or commands.
