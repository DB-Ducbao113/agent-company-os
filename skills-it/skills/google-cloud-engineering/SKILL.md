---
name: google-cloud-engineering
description: Implement and verify Google Cloud infrastructure, workloads and managed AI integrations using official Google Cloud Skills. Use for Cloud Run/GKE, IAM/service accounts, Gemini on Google Cloud, API gateways, managed data/storage, CI/CD, observability, cost and production hardening, with explicit environment and deployment authorization.
---

> Agent Company OS unified policy: this is a specialist owned by `developer` (Gate 5). Follow the root [AGENTS.md](../../../AGENTS.md) and [unified workflow](../../../workflow/UNIFIED-SKILLS.md). The core owner and Orchestrator retain gate authority. Use this capability only within the routed scope; do not start a second workflow, approve a gate, or publish independently.

# Google Cloud Application and Infrastructure Engineering

## Decide scope and capabilities

Use only for actual Google Cloud development or infrastructure. Identify
existing Google Cloud project, billing profile if relevant, owner, data
region, organization/IAM policy, workload identity, chosen services,
infrastructure-as-code tool, deployment boundaries and rollback policy.
Cloud design decisions affecting overall architecture belong to Gate 2;
credential or data-permission changes require the relevant Security review.

## Execute in verified stages

1. Read the applicable [Google Cloud official skills catalog](../../../skills-index/OFFICIAL-SOURCE-CATALOG.json)
   and match source paths to the requested service. For managed model
   development use the [Google Cloud Gemini API guide](../../../vendor/enterprise-skill-references/google-skills/skills/cloud/gemini-api/UPSTREAM.md).
2. Establish real project/service identity, API activation, service account
   boundaries, existing quotas and region support. Verify actual `gcloud`
   commands and resource names against the installed CLI and official
   documentation; never invent capabilities from skill text.
3. Make scoped changes in IaC/application files, respecting existing
   deployments and budgets. Default to dry-run/plan for infrastructure and
   avoid creating billable resources without explicit authority.
4. Store secrets in approved managed secret mechanisms. Apply least
   privilege, private networking, authentication, logging, encryption
   requirements, rate limits and workload isolation. A sandbox test project
   is not authorization to modify production.
5. Validate code and IaC statically; run local tests and supported emulators,
   check resource drift and schema compatibility. An authenticated cloud
   smoke may be run only with existing permitted credentials and environment.
6. Capture exact command/exit/status evidence, region/project/environment,
   versioned plans, cost estimates labeled estimates, observed resource IDs,
   rollback and outstanding checks. Do not claim deployments or performance
   improvements that have not been measured.

## Handoff

Deliver repository diff, IaC plan, minimum IAM matrix, configuration docs,
actual validation evidence, cost/region caveats, release strategy and next
actions. Integrate through Gate 6, independently verify at Gate 7, and
perform production rollout only via authorized Gate 8.

Primary source: [google/skills](https://github.com/google/skills),
Apache-2.0, pin recorded in the source catalog.
