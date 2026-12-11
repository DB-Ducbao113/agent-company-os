---
name: cloudflare-edge-engineering
description: Build and verify Cloudflare Workers, Agents SDK, Durable Objects, Workflows, D1/R2 storage, caches, authentication, edge security and deployment paths. Use for Cloudflare-hosted apps, distributed state, durable agent runtimes, Wrangler configuration, network behavior and migration with official Cloudflare skills and scoped production tests.
---

> Agent Company OS unified policy: this is a specialist owned by `developer` (Gate 5). Follow the root [AGENTS.md](../../../AGENTS.md) and [unified workflow](../../../workflow/UNIFIED-SKILLS.md). The core owner and Orchestrator retain gate authority. Use this capability only within the routed scope; do not start a second workflow, approve a gate, or publish independently.

# Cloudflare Edge, Workers and Durable Agents

## Applicability

Only route this specialist when the affected app/service is on Cloudflare
or a Cloudflare migration is explicitly in scope. Identify actual Worker,
zone/account, `wrangler` version, bindings, secrets, routes, environment,
existing migrations, data-residency limits and deployment permission. The
Cloudflare account's current service availability, pricing, limits and
preview/stable API choices require official/current verification.

## Execution workflow

1. Choose platform-specific docs from the
   [Cloudflare routing guide](../../../vendor/enterprise-skill-references/cloudflare-skills/skills/cloudflare/UPSTREAM.md)
   and use only appropriate references; for HTTP Workers read
   [Workers best practices](../../../vendor/enterprise-skill-references/cloudflare-skills/skills/workers-best-practices/UPSTREAM.md).
2. Inspect runtime constraints: request lifecycle, resource bindings,
   request/body limits, regional consistency, Durable Object identity,
   D1/R2 storage semantics, queues/Workflows and cross-worker calls.
   Decide whether persistence and recovery actually require Durable
   Objects/Workflows instead of relying on a chat Stop Hook.
3. For persistent agents, read the
   [Agents SDK guide](../../../vendor/enterprise-skill-references/cloudflare-skills/skills/agents-sdk/UPSTREAM.md);
   for entity-scoped transactional state read
   [Durable Objects](../../../vendor/enterprise-skill-references/cloudflare-skills/skills/durable-objects/UPSTREAM.md).
   Define idempotency, migration/versioning, locks/retries and durable checkpoints.
4. Apply input validation, tenant isolation, least-privilege bindings,
   secret management, Access/Zero Trust and authorized rate-limiting/WAF
   changes. No provider-specific guide overrides explicit user permission
   for DNS, billing, account grants or deployment.
5. Implement scoped worker/config changes. Reproduce errors with actual
   request/response inputs and existing supported local emulators/tests.
   Test health, error states, local storage/retry, queue events, auth, logs
   and compatibility with production data.
6. Validate resource and route mapping in the correct environment.
   Separate static build evidence from deployed Workers behavior; verify
   live traffic only when publication is authorized. Record rollback plan
   and data compatibility, including migrations that cannot be trivially
   reversed.
7. Submit exact file/config changes, observed test commands, zone/route
   scope (without secrets), migration evidence, operational metrics and
   remaining release/QA checks to the parent task.

## Sources

- [Official Cloudflare Skills](https://github.com/cloudflare/skills)
- [Cloudflare developer documentation](https://developers.cloudflare.com/)
- [Source inventory and pinned revisions](../../../skills-index/OFFICIAL-SOURCE-CATALOG.json)

The source snapshots are reference-only; this skill does not install
Wrangler, turn on paid services, or deploy a Worker.
