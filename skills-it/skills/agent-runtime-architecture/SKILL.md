---
name: agent-runtime-architecture
description: Architect durable, observable and permission-bounded AI-agent systems with state, tools, subagents, handoffs, checkpoints and resumable execution. Use when designing agent backends, MCP connectors, autonomous workflows, multi-agent coordination, runtime/hosting choices, long-running tasks or workflow recovery; compare provider platforms using pinned Google, Microsoft, AWS, Cloudflare, OpenAI and Anthropic references before choosing.
---

> Agent Company OS unified policy: this is a specialist owned by `solution-architect` (Gate 2). Follow the root [AGENTS.md](../../../AGENTS.md) and [unified workflow](../../../workflow/UNIFIED-SKILLS.md). The core owner and Orchestrator retain gate authority. Use this capability only within the routed scope; do not start a second workflow, approve a gate, or publish independently.

# Durable AI Agent Runtime Architecture

## Applicability and required inputs

Choose this specialist only if the scope adds an actual agent runtime, tool
service, durable job orchestration, multi-agent coordination or execution
platform change. Do not engage it for a prompt rewrite or ordinary CRUD
feature. Consume requirements, risk/approval constraints, expected job
duration, hosting environment, existing data stores, SLO, budget and the
current Orchestrator's loop/worker guard contract.

## Core design workflow

1. **Classify execution semantics.** Separate an interactive chat turn from a
   durable server process and from external scheduled jobs. Define triggers,
   run identity, tenant/account context and every permissible side effect.
   A `SKILL.md` and a Stop Hook are not background job schedulers.
2. **Specify the graph.** Name nodes, owner roles, prerequisites, parallel
   read-only branches, irreversible actions, checkpoints, final closure and
   failure/rollback paths. Keep the existing Agent Company OS Orchestrator as
   the only task-level authority; vendor agents are execution backends,
   not competing gate owners.
3. **Guarantee idempotency.** Persist run IDs, attempt IDs, work-unit versions,
   tool-call receipts, dependency/evidence hashes and escalation reasons.
   Distinguish unknown result from failed result. Use leases/fencing tokens or
   compare-and-swap to reject late reports after worker replacement; preserve
   accepted work after a process crash.
4. **Model task state explicitly.** Define PENDING/READY/RUNNING/SUBMITTED/
   VERIFYING/REWORK/BLOCKED/WAITING_USER/COMPLETE; specify legal transitions
   and a closure predicate that covers *all* in-scope requirements. No single
   model response, worker DONE message, hook result or aggregate test count
   certifies the final task.
5. **Choose a runtime using evidence.** Compare Google Gemini Agent Platform,
   Microsoft Foundry and Durable Task, AWS AgentCore/Bedrock, Cloudflare Agents
   SDK/Workflows/Durable Objects, or an explicitly supported self-hosted
   workflow engine. Evaluate deployment model, auth, replay semantics,
   regional constraints, scale, pricing, logging, vendor lock-in and disaster
   recovery. Do not invent feature availability or provider pricing.
6. **Define tool trust boundaries.** Server-side identity, least privilege,
   user approvals for destructive operations, secret isolation, input/output
   schemas, tool result provenance, hostile text/prompt injection defenses,
   rate limits, cost caps and safe interruption.
7. **Design observable recovery.** Persist normalized events and machine
   trace IDs, success/failure counts, tool latency, retry and dead-letter
   handling, error budgets, queue liveness and a precise resume cursor.
   Prevent hot retry loops and protect data from duplicate writes.
8. **Prove the architecture with failure injection.** Test process death during
   dispatch, unknown tool outcome, stalled worker, malicious tool text, stale
   results, changed upstream evidence, consent blocked, missing credentials,
   recovery from persisted state and final closure without missing nodes.
   Distinguish diagrams from an end-to-end running durability test.

## Primary references

- [Pinned ECC agent-harness construction](../../../vendor/approved-skill-sources/ecc/skills/agent-harness-construction/UPSTREAM.md) and [verified work-item outcomes](../../../vendor/approved-skill-sources/ecc/docs/architecture/verified-work-item-outcomes.md), integrated under [selective ACO adaptation](../../../workflow/ECC-ADAPTATION.md). Reference only; no ECC queue/runtime installed.

- [Google agent eval and iteration](../../../vendor/enterprise-skill-references/google-skills/skills/cloud/agent-platform-eval-flywheel/UPSTREAM.md)
- [Google multi-agent security](../../../vendor/enterprise-skill-references/google-skills/skills/cloud/google-cloud-solution-multi-agent-security/UPSTREAM.md)
- [Microsoft Foundry](../../../vendor/enterprise-skill-references/microsoft-skills/.github/plugins/azure-skills/skills/microsoft-foundry/UPSTREAM.md)
- [AWS Bedrock and AgentCore](../../../vendor/enterprise-skill-references/aws-toolkit/skills/core-skills/amazon-bedrock/UPSTREAM.md)
- [Cloudflare Agents SDK](../../../vendor/enterprise-skill-references/cloudflare-skills/skills/agents-sdk/UPSTREAM.md)
- [Anthropic MCP builder](../../../vendor/enterprise-skill-references/anthropic-skills/skills/mcp-builder/UPSTREAM.md)
- [OpenAI developer skills catalog](https://github.com/openai/skills)
- [Official source identities and availability](../../../skills-index/OFFICIAL-SOURCE-CATALOG.json)

These are read-only references; live service commands and platform details
must be reverified against the actual SDK and official current docs.

## Output and handoff

Produce a Gate 2 architecture note and ADR covering workload classification,
candidate comparison, graph/state model, evidence and custody contract,
security boundaries, consistency/idempotency guarantees, cost envelope,
failure matrix, recovery tests and acceptance criteria. Route implementation
to Developer or provider-specific engineers, security checks to Gate 4 and
actual end-to-end failure/replay evidence to Integration and QA. Do not claim
unattended execution without an installed, tested durable host.
