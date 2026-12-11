---
name: openai-platform-development
description: Implement production OpenAI API and Codex/ChatGPT application integrations, including Responses API, structured generation, tools/function calling, agents, realtime/media, retrieval, tracing and developer documentation. Use for GPT/OpenAI model-backed features, ChatGPT Apps, SDK upgrades and compatibility verification with version-checked official references.
---

> Agent Company OS unified policy: this is a specialist owned by `developer` (Gate 5). Follow the root [AGENTS.md](../../../AGENTS.md) and [unified workflow](../../../workflow/UNIFIED-SKILLS.md). The core owner and Orchestrator retain gate authority. Use this capability only within the routed scope; do not start a second workflow, approve a gate, or publish independently.

# OpenAI API, Agents and Codex Integration

## Preconditions

Confirm the approved application feature, explicit OpenAI product/service,
client SDK language/version, accepted data exposure, target deployment and
rate/cost limits. Do not conflate ChatGPT UI plugins, the OpenAI Platform API
and a local Codex plugin: they have different integration surfaces and
authorization. Use live, official documentation to determine current API
support, model IDs, pricing, quotas and tool availability; do not invent them
from old knowledge or from third-party examples.

## Engineering workflow

1. Read [OpenAI's official docs skill](../../../vendor/enterprise-skill-references/openai-skills/skills/.curated/openai-docs/UPSTREAM.md)
   and, for ChatGPT Apps,
   [official ChatGPT Apps skill](../../../vendor/enterprise-skill-references/openai-skills/skills/.curated/chatgpt-apps/UPSTREAM.md).
   For Codex-specific extension, consult the
   [official plugin repository](https://github.com/openai/plugins) and
   verify the actual host's manifest/tool schema.
2. Choose the right API contract for the real task (structured output,
   image/audio/realtime, retrieval, function calling, agent tools). Define
   strict request/response JSON schemas, tool permissions, context
   ownership, privacy, TTL, timeouts, cancellation and usage budgets.
3. Implement a testable client boundary. Keep secrets in permitted
   server-side storage and prevent logging raw sensitive prompts/tool data.
   Treat model output as untrusted. Server-side code must authorize each
   requested tool action and validate all user, tenant and document IDs.
4. For long-running agent work, persist run/attempt IDs and authoritative
   ledger/evidence separately from conversational context. Reconcile
   uncertain tool outcomes before retries; enforce independent final checks,
   realistic error handling and explicit publication permissions.
5. Run unit/contract tests for payloads and errors, rate limits, tool-choice
   mistakes, prompt injection through retrieved content, streaming
   partials, malformed outputs, context limits and cost caps. If a
   connected key is available and authorized, run a live environment smoke;
   label anything not run as NOT_VERIFIED.
6. Compare actual observed behavior to acceptance criteria; document
   SDK/model version and timestamp, prompt/tool checksums, trace IDs,
   latency/token usage and compatibility constraints. Handoff code for
   independent review and scenario regression.

## Official references

- [OpenAI Skills Catalog](https://github.com/openai/skills)
- [OpenAI Plugins](https://github.com/openai/plugins)
- [Official platform documentation](https://platform.openai.com/docs)
- [OpenAI security threat modeling](../../../vendor/enterprise-skill-references/openai-skills/skills/.curated/security-threat-model/UPSTREAM.md)

The imported examples are reference-only, not installed OpenAI connectors,
account permissions or automatic access to model/tool services. The canonical
Orchestrator retains all parent-task and gate authority.
