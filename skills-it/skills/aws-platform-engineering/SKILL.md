---
name: aws-platform-engineering
description: Build, review and operate AWS applications and cloud workloads using official AWS agent toolkit guides. Use for Bedrock/AgentCore, Lambda, IAM, API Gateway, S3, AWS SDK, cloud security, cost, deployment pipelines, infrastructure as code and agent runtime support with pinned first-party references and environment-specific validation.
---

> Agent Company OS unified policy: this is a specialist owned by `developer` (Gate 5). Follow the root [AGENTS.md](../../../AGENTS.md) and [unified workflow](../../../workflow/UNIFIED-SKILLS.md). The core owner and Orchestrator retain gate authority. Use this capability only within the routed scope; do not start a second workflow, approve a gate, or publish independently.

# AWS Platform, Bedrock and AgentCore Engineering

## Boundaries

Record AWS account, region, role, service versions, environment and actual
resource names from authenticated evidence. Use the requested architecture
and current infrastructure tooling; do not assume an AWS credential, payment
authorization, production deployment privilege or service availability.
An app that uses AWS remains subject to the canonical Developer,
Security, Integration, QA and Release gates.

## Engineering work units

1. Match the user requirement to the official
   [AWS agent toolkit](https://github.com/aws/agent-toolkit-for-aws)
   and actual requested AWS service. Do not run all toolkit tools, activate
   alternate agents or install an MCP service just because its guide exists.
2. Read the source-matched
   [Bedrock/AgentCore guide](../../../vendor/enterprise-skill-references/aws-toolkit/skills/core-skills/amazon-bedrock/UPSTREAM.md)
   for foundation models and durable agents, or the
   [SDK Python guide](../../../vendor/enterprise-skill-references/aws-toolkit/skills/core-skills/aws-sdk-python-usage/UPSTREAM.md)
   for Python. Verify the current regional and model APIs before coding.
3. Before provisioning, inspect existing IaC, network topology, IAM trust,
   workload roles, KMS policies, quota, data residency and rollback plan.
   Prefer dry-run/cloudformation change-set/plan where supported. Never
   mutate a live account on an illustrative example command.
4. Implement the smallest scoped vertical slice; use managed identity and
   appropriately scoped credentials. Protect logs, avoid secrets in
   CloudFormation/commit history, validate event/source inputs, and ensure
   exactly-once business semantics through idempotency and deduplication,
   not a blind assumption that AWS event delivery is unique.
5. Apply threat modeling and least privilege via the
   [AWS security guide](../../../vendor/enterprise-skill-references/aws-toolkit/skills/core-skills/aws-security/UPSTREAM.md).
   Bedrock AgentCore tools must validate tenant identity and tool authority;
   model text cannot grant access to IAM resources.
6. Run real local validation and tests; where authorized and credentialed,
   verify cloud resource state, permissions, logs, retries, DLQ/replay,
   throttling, deployment rollback and budget. Keep measured billing data
   separate from estimates from the
   [AWS cost guide](../../../vendor/enterprise-skill-references/aws-toolkit/skills/core-skills/aws-billing-and-cost-management/UPSTREAM.md).
7. Hand code/IaC, test results, state-change receipts, outstanding issues,
   security matrix and rollback plan to Integration, independent QA and
   Release. Do not mark a cloud service working from IaC compilation alone.

## References

- [AWS deployment/CI-CD](../../../vendor/enterprise-skill-references/aws-toolkit/skills/core-skills/aws-deployment/UPSTREAM.md)
- [AWS Labs reusable agent skills](https://github.com/awslabs/ai-skills)
- [Official AWS Skills inventory](../../../skills-index/OFFICIAL-SOURCE-CATALOG.json)

No source scripts, billable AWS calls or account modifications are executed
merely by loading this skill.

## Handoff

The Developer submits source/IaC files, actual commands and results, authenticated
resource identities only when verified, least-privilege review, cost estimates
with assumptions, rollback constraints and unresolved errors. The Orchestrator
routes required integration, independent security/QA checks and the final
release gate without marking the parent task complete at implementation PASS.
