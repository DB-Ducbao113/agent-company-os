---
name: backend-system-design
description: Design and review backend systems around business flows. Use for service architecture, APIs, databases, schemas and permissions, transactions, caches/queues, traffic distribution, media, migrations, replication, backup, and recovery.
---

> Agent Company OS unified policy: this is a specialist owned by `solution-architect` (Gate 2). Follow the root [AGENTS.md](../../../AGENTS.md) and [unified workflow](../../../workflow/UNIFIED-SKILLS.md). The core owner and Orchestrator retain gate authority. Use this capability only within the routed scope; do not start a second workflow, approve a gate, or publish independently.


# Backend system design

1. **Understand flows before choosing technology.** Read requirements and the running system. Identify actors, when results must be visible, authoritative data, and invariants under duplication, concurrency, and interruption. Record assumptions affecting scope, load, or permissions.
2. **Establish boundaries and contracts.** For each flow identify data ownership, authorization, requests/responses, actionable errors, and transaction boundaries. Preserve compatible existing architecture where it meets requirements. Base service, queue, and cache decisions on load, latency, failure, and ownership evidence. Use [flows, architecture, and APIs](references/architecture-and-contracts.md).
3. **Design failure paths alongside the main flow.** Specify duplicate requests, ambiguous write timeouts, worker retries, cancellation, and partial failures. Enforce invariants through data or state transitions and test with the actual engine. Use [data, retry, and concurrency](references/data-and-concurrency.md).
4. **Define verification and operations within scope.** Specify logs, metrics, migrations, rollout, recovery, and acceptance. Design handoffs explain decisions, alternatives, assumptions, and unverified areas. When implementation is assigned, test main and failure paths in the repository and identify tested environments. Use [verification, deployment, and operations](references/operating-and-verification.md).

See the [video render queue example](references/video-render-example.md) for asynchronous design from API contracts to tests.

For data systems, read [database design and operations](references/database-design-and-recovery.md). For layered architecture, read [traffic, processing, and data distribution](references/distribution-and-delivery.md). For restricted originals or web protection, use [Rebuild Lens Security](../web-asset-security-specialist/SKILL.md).
