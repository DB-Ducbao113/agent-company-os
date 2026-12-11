---
name: microsoft-azure-engineering
description: Engineer and verify Azure applications, Microsoft Foundry AI agents, Azure Functions, Durable Task, SDK authentication, Azure observability and cost controls. Use for Microsoft/Azure cloud features, identity, deployment configuration, AI services and agent hosting with official pinned Microsoft Skills and Microsoft Learn references.
---

> Agent Company OS unified policy: this is a specialist owned by `developer` (Gate 5). Follow the root [AGENTS.md](../../../AGENTS.md) and [unified workflow](../../../workflow/UNIFIED-SKILLS.md). The core owner and Orchestrator retain gate authority. Use this capability only within the routed scope; do not start a second workflow, approve a gate, or publish independently.

# Microsoft Azure and Foundry Engineering

## Preflight

Read the approved spec, resource/environment identifiers, cloud tenancy,
region, billing limits, resource groups and existing infrastructure. Verify
the runtime/SDK version, `az` and/or `azd` CLI availability and supported
Azure services. Do not create resource groups, subscribe to paid features,
move production data or deploy without scoped authorization. Authentication,
conditional access, managed identities, RBAC and secrets require independent
Security review when changed.

## Task-specific execution

1. Select an exact skill from the pinned
   [Microsoft Skills catalog](../../../skills-index/OFFICIAL-SOURCE-CATALOG.json)
   rather than all Azure skill versions. Prefer the service's supported
   SDK/CLI docs and project version over generic generated examples.
2. For Microsoft Foundry agents and models, read the
   [official Foundry source guide](../../../vendor/enterprise-skill-references/microsoft-skills/.github/plugins/azure-skills/skills/microsoft-foundry/UPSTREAM.md).
   Distinguish model deployment, agent runtime, model evaluation,
   monitoring, quota and pricing decisions.
3. For serverless tasks, consult [Azure Functions](../../../vendor/enterprise-skill-references/microsoftdocs-agent-skills/skills/azure-functions/UPSTREAM.md)
   or [Durable Task](../../../vendor/enterprise-skill-references/microsoftdocs-agent-skills/skills/azure-durable-task/UPSTREAM.md),
   checking exact SDK and host version. Durable functions need replay-safe
   orchestration; do not repeat side effects during replay or recovery.
4. Implement isolated changes: repo configuration/IaC, service identity,
   application paths, retries, idempotency, observability and operational
   endpoints. Preserve existing environment and lockfile conventions.
5. Apply least privilege, secret/config separation, region/data residency,
   network controls and service-specific authentication. On any API/tool
   receiving model output, enforce tenant/resource authorization outside
   the model.
6. Execute the repository's applicable unit, integration and IaC validations
   and a pre-authorized cloud smoke when the exact resource is accessible.
   Check logs, SDK/CLI version, deployed resource identity, telemetry,
   failure recovery and clear rollback paths. Avoid self-approval.
7. Record cost as estimated unless real billing data is observed; annotate
   source, timestamp and assumptions. Preserve reliable error/permission
   evidence and notify the Orchestrator of blocked branches.

## Official sources

- [Microsoft Skills / Foundry](https://github.com/microsoft/skills)
- [Azure Skills](https://github.com/microsoft/azure-skills)
- [Microsoft Learn Agent Skills](https://github.com/MicrosoftDocs/Agent-Skills)
- [Azure Security](../../../vendor/enterprise-skill-references/microsoftdocs-agent-skills/skills/azure-security/UPSTREAM.md)
- [Microsoft Azure cost analysis](../../../vendor/enterprise-skill-references/microsoft-skills/.github/plugins/azure-cost/skills/cost-analysis/UPSTREAM.md)

All referenced guides are pinned metadata or read-only snapshots; they do
not grant Azure credentials, reserve quota or set up new MCP servers.

## Handoff

Provide bounded source/IaC diff, resource and identity matrix, monitored
failure/retry contract, exact test commands and results, scope-limited cloud
evidence, costs and risk notes, rollback instructions and remaining gates.
Deployment and publication remain Gate 8.
