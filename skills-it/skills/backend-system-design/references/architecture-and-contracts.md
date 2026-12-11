# From business flows to architecture and API contracts

## Identify what must remain true

| Question | Useful output |
| --- | --- |
| Where does the main flow end? | Actor, action, client-visible result, and persistence location. Include user-facing failure and cancellation paths. |
| What determines data and permissions? | Entities, owner/tenant, readers/writers, authoritative system, valid states, and server-side enforcement points. |
| What must always hold? | Concrete invariants: an acknowledged request remains discoverable; an old worker cannot resurrect a cancelled result. |
| Which constraints are measured? | Peak load, payload size, processing time, latency budget, storage, and recovery time where available. Label estimates with assumptions and sources. |

For an existing system, map client, API, DB, storage, and dependencies. Measure or inspect code to identify constraints. Start with the smallest change satisfying invariants. An existing service module may preserve one transaction boundary. Separate workers suit slow tasks requiring independent scaling. Queues support controlled retry and load regulation. Caches serve measured read paths with explicit staleness tolerance. Separate services need actual ownership, deployment, failure, or data boundaries.

Record units in capacity estimates. In a stable system, average concurrency is approximately arrival rate times time in the system. For single-job workers, average occupied slots are approximately arrival rate times mean processing duration. Compare with actual serving slots and also measure p95, bursts, backlog age, and dependency limits before declaring capacity.

## Contract with callers

- Define method, path, required fields, version, status, ownership, and examples. For pagination specify stable ordering, tie-breakers, and behavior when data changes between pages. Use machine-readable error codes with enough detail for frontend handling. Problem Details may suit the project contract.
- For asynchronous work, return `202 Accepted` with an ID or tracking URL once the request is durably recorded for continuation. Define accepted, processing, completed, failed, and cancelled states as applicable. Specify result authorization, polling/events, expiry, and retry eligibility. A 202 response acknowledges receipt; work status can still change.
- Derive principals from authenticated sessions/tokens. Enforce authorization on actual resources at server boundaries for reads, writes, downloads, and state changes. Define errors for other users' resources to avoid disclosure. Check logs, traces, and unauthorized errors using sample data.
- Define business identity or idempotency-key fields, key retention, and cancellation versus retry semantics. Read [data consistency](data-and-concurrency.md).

References: [HTTP Semantics](https://www.rfc-editor.org/rfc/rfc9110.html) and [Problem Details](https://www.rfc-editor.org/rfc/rfc9457.html).
