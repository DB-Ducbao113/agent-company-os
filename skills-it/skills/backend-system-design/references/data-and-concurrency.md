# Data, transactions, retries, and background work

## Enforce invariants where possible

- Use data constraints for stable rules: owner-scoped uniqueness, foreign keys, required fields, and value limits. Define state transitions as `previous state -> action -> next state`, including actor and side effects. Use conditional updates, versions, or locks for competing processes; inspect affected-row counts to return the correct conflict result.
- Put changes belonging to one invariant in a transaction. Understand isolation in the actual DB. When conflicts require retry, retry the entire transaction within appropriate limits. External service calls need their own resource/retry boundaries. Keep transactions short when external work can block or repeat.

## A request may arrive repeatedly

| Situation | Required decision |
| --- | --- |
| Client retries after timeout | Scope keys by owner/tenant and operation; define equivalent payloads. Persist key and effects in one transaction. Equivalent duplicate payloads return the same logical result; different payloads use the defined conflict error. |
| DB committed but event not published | When publishing across systems, write an outbox in the same transaction. Publish with a stable event ID; lost acknowledgments can cause repeats. Consumers persist deduplication with their own write or process idempotently under the contract. |
| Two workers receive one job | Claim with an atomic conditional update. Use leases/heartbeats for long work where needed. Reclaims receive a new token/version so old executions cannot overwrite newer results. |
| Cancellation races with completion | Use monotonic state transitions and conditional updates. A cancelled job cannot publish through an old worker. If completion already won, return the contracted too-late behavior. Plan cleanup of generated but unpublished artifacts/resources. |

An outbox suits writes owned by two storage systems. If one DB already stores durable claimable job state, workers may read jobs there. For files or external side effects, distinguish repeatable work from effects published once. For example, store artifacts by job and claim attempt, allowing only the valid attempt to update the download pointer.

## Reads, caches, and backlog

- Choose indexes from actual queries and compare execution plans using realistically distributed data. Record effects on latency, write cost, and read-after-write visibility from indexes, replicas, and caches.
- Scope cache keys by tenant/version, define the source of truth, invalidation, and TTL. Verify revoked permissions and changed content through cached reads. Document accepted stale cases and duration when favoring availability.
- Retry only recoverable errors, bounding attempts and total time. Use jittered backoff for concurrent workers. Set deadlines, concurrency limits, backpressure, and a failed-job location for investigation/scoped replay. Track oldest-job age alongside queue depth to distinguish brief bursts from sustained overload.

References: [PostgreSQL Transaction Isolation](https://www.postgresql.org/docs/current/transaction-iso.html) and [Transactional Outbox](https://docs.aws.amazon.com/prescriptive-guidance/latest/cloud-design-patterns/transactional-outbox.html).
