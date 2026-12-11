# Backend verification, deployment, and operations

## Derive tests from design decisions

| Decision | Useful tests |
| --- | --- |
| API/client contract | Happy path, invalid input, resource authorization, actionable responses, and current client compatibility. Compare endpoints, statuses, payloads, and terminal states. |
| Multi-step writes | Mid-operation rollback, concurrent duplicate submissions, and retry after lost responses. Inspect final DB state, not only response status. |
| Workers/queues | Duplicate messages, restart after each write/publish, timeout, lease expiration, and cancellation immediately before publication. Verify actual recovery and side effects. |
| Cache/rate limits | Cold/warm caches, permission/data changes, TTL expiry, bursts, and multiple tenants where relevant. |
| Migration/rollout | Existing data, mixed versions under rolling deploys, backfill progress, reruns, and failure recovery. |

Use actual DB/queue versions when proving production properties. Fixtures verify design invariants only in their tested environments. For latency/capacity measurements record datasets, frequency, duration, appropriate p50/p95/p99, errors, bottlenecks, and dependency limits.

## Operational handoff

1. Choose signals from user expectations. For slow APIs measure flow latency/errors. For jobs measure start delay, completion time, backlog, terminal failures, and retries. Log request/job/event IDs, state, and outcomes. Correlate traces across API, store, and worker where needed. Exclude sensitive data and tokens from telemetry.
2. Distinguish measured SLIs, target SLOs, environments, and alert criteria. Define degradation responses such as stopping rollout, reducing new jobs, disabling features, or recovering stuck jobs. For data-risking changes define backups, restore, and acceptable recovery time/data loss.
3. For schema changes compatible with concurrent releases, add structures, deploy compatible readers/writers, run repeatable backfills, reconcile, then remove old structures once callers have migrated. Verify old applications can read new data during rollback windows. Plan roll-forward or restore for hard-to-reverse data operations.
4. Design handoffs include readable diagrams, invariants, API/schema/state, reasoned tradeoffs, risk-based tests, and unmeasured assumptions. Implementation handoffs identify actual runs, environments, results, and unverified scope.

Reference: [OpenTelemetry Signals](https://opentelemetry.io/docs/concepts/signals/).
