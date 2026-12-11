# Distributing traffic, processing, and data

## Map main routes and failure boundaries

```mermaid
flowchart LR
  U[User] --> E[Edge CDN and access policy]
  E --> P[Public website and previews]
  E --> L[Load balancer or API gateway]
  L --> A[App or API]
  A --> D[(Database primary)]
  A --> Q[Job queue]
  Q --> W[Worker]
  W --> O[(Private object storage)]
  W --> D
  A --> O
```

This is one possible architecture; keep component count proportional to requirements. Record callers, reads/writes, failure domains, permissions between layers, timeouts, and unavailable-dependency outcomes. For static web, APIs, and private files, describe three distinct routes under actual domains or hostnames.

| Route | Design and checks |
| --- | --- |
| CDN and public web | Cache versioned static files where appropriate. Separate HTML/session response caches by authorization and content. Verify matching asset versions after deployment, cold caches, and purge. |
| App/API | Distribute load through a proxy/gateway/load balancer for multiple instances. Persist sessions appropriately; define liveness/readiness and deployment draining. Read LB behavior when all targets are unhealthy. Test instance loss, restart, and in-flight requests. |
| Async jobs | Separate workers for slow work or loads differing from APIs. Limit concurrency by DB/storage/downstream capacity, measure backlog age, and define deadlines and retry termination. Test duplicate delivery, stuck tasks, and departing workers. |
| Data | Preserve authoritative writes. Use read replicas only where lag is acceptable and choose consistent reads where required. Budget pools at app autoscaling ceilings. Test drain, failover, and reconnection with the intended configuration. |
| Media and large files | Let object storage/CDN carry file transfer. APIs authenticate, authorize, and grant downloads/streaming under configuration. Verify completed uploads, correct variants, and player Range requests. [Asset delivery](../../web-asset-security-specialist/references/protected-asset-pipeline.md) |

## Scaling

- Start with a region and failure-isolation plan. Add availability zones/regions when required by SLOs, latency, residency, or observed regional failures. For active/passive, define promotion ownership and return conditions. Before active/active writes, establish record ownership, conflict resolution, latency, and network-partition policy.
- Contain incidents with deadlines, backpressure, and dependency bulkheads. Retry where sufficient information and idempotency exist; avoid layered retry amplification. Measure p95/p99, errors, pool state, asset fetch time, and job age. Test how ancillary failures affect the main flow.
- For rollout document client/app/worker/schema compatibility, canary routing where used, stop signals, and recovery. Compare diagrams with node loss, connection exhaustion, replica lag, version skew, origin permission loss, and data recovery tests.

Sources: [AWS ALB health checks and fail-open](https://docs.aws.amazon.com/elasticloadbalancing/latest/application/target-group-health-checks.html) and [PostgreSQL warm standby](https://www.postgresql.org/docs/current/warm-standby.html).
