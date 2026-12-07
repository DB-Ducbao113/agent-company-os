# Design example: video render queue

**Goal.** Users submit an edit version for rendering, track progress, cancel before completion, and retrieve results only when authorized. Assume rendering exceeds API timeouts. This illustrates long-running job design.

```mermaid
flowchart LR
    C[Client submits request] --> A[API checks authorization]
    A --> T[(Job and outbox in one transaction)]
    T --> P[Publisher]
    P --> Q[Queue]
    Q --> W[Worker claims with lease]
    W --> S[(Artifacts by attempt)]
    W --> T
    C --> R[Owner-authorized status API]
    R --> T
    R --> S
```

| Point | Contract and invariant |
| --- | --- |
| Submit `POST /render-jobs` | Derive owner from principal. Authorize source assets, pin input versions/parameters. Record job and acceptance event in one transaction; return 202 and tracking route. Enforce uniqueness by owner and request idempotency key. |
| Read `GET /render-jobs/{id}` | Return status, measurable progress, and displayable errors. Authorize before returning metadata or appropriately bounded download access. |
| Claim/render | States: `queued -> running -> succeeded/failed`. Claims have lease epochs. Store artifacts by ID/claim and complete only while running, with the current claim and unexpired lease. |
| Cancel | Conditionally transition `queued`/`running` to `cancelled`; preserve cancellation thereafter. Workers may need to stop processes and clean artifacts. If `succeeded` wins first, return the contracted too-late result. |
| Recover | Publisher resends unacknowledged events. Workers handle duplicates through state/lease. Reclaim expired leases with a higher epoch. Logs/metrics distinguish long waits, reruns, and terminal failures. |

## Example tests

1. Concurrent equivalent requests with one key create one job/outbox event. Different payloads with the same owner/key conflict. Other owners have separate key scope and cannot read the first owner's jobs.
2. Simulate failure after job insertion but before outbox insertion: both roll back. Lost publish acknowledgments can repeat the same event ID; consumer effects occur once in the tested case.
3. Two workers contend for one active lease; one wins. After expiry a new worker claims with a higher epoch; late completion by the old worker is rejected. If cancellation wins before publication, status remains cancelled.
4. Measure API submission p95, waiting time, and rendering separately. Local invariant evidence requires actual DB/queue/storage and load tests before production-capacity claims.
