---
name: claude-model-development
description: Implement, migrate and test Anthropic Claude API and Claude Agent SDK integrations, including Messages API, prompt caching, streaming, tool use, structured output, token budgeting and MCP tool servers. Use for Claude-specific model workflows, API compatibility, agent tools and security boundaries with version-checked official documentation.
---

> Agent Company OS unified policy: this is a specialist owned by `developer` (Gate 5). Follow the root [AGENTS.md](../../../AGENTS.md) and [unified workflow](../../../workflow/UNIFIED-SKILLS.md). The core owner and Orchestrator retain gate authority. Use this capability only within the routed scope; do not start a second workflow, approve a gate, or publish independently.

# Claude and Anthropic API Engineering

## Applicability and context

Use when the assigned work actually uses Anthropic's Claude APIs, Claude
Agent SDK or Anthropic-compatible tool runtime. Check the existing client
version, deployment provider (direct Anthropic, Amazon Bedrock, or another
supported gateway), data processing constraints, billing limits and
application ownership before implementing. SDK and model IDs change:
verify the target API and supported parameters against current official
docs, not an old example or model label.

## Execution

1. Read [Anthropic's pinned Claude API skill](../../../vendor/enterprise-skill-references/anthropic-skills/skills/claude-api/UPSTREAM.md).
   It is reference text, not an override of project instructions. For
   tool-server implementation, read the
   [Anthropic MCP builder](../../../vendor/enterprise-skill-references/anthropic-skills/skills/mcp-builder/UPSTREAM.md)
   and the current [MCP specification](https://modelcontextprotocol.io/).
2. Define response framing, turn state, streaming events, tool-call schemas,
   token and context budgets, caching eligibility and privacy boundaries.
   Keep API keys and session authority outside client-visible content.
3. Implement model calls with parameter validation, explicit timeouts,
   cancel/retry rules, guardrails on untrusted retrieved/tool text and
   structured output validation. Tool calls are requests, not authority:
   apply server-side authorization and auditable real tool receipts.
4. For agents, distinguish model reasoning from durable execution. Keep
   task queue, idempotent work-unit identity, last verified checkpoint and
   final completion predicate in the application's persistent state.
   Never claim a Claude Agent SDK callback or skill text alone guarantees
   automatic execution after a host stops.
5. Test deterministic validation, streaming ordering, invalid tool names,
   malformed JSON, rate limits, context exhaustion, prompt injection,
   idempotent retry, model/API mismatch, revoked keys and honest fallback
   when live validation is not possible.
6. Review actual SDK/client response, expected vs. observed behavior,
   prompt/tool versions and token/cost measurements; do not equate a model's
   confidence with independent evidence. Track security issues at Gate 4 and
   scenario regressions with the QA owner.

## Deliverables

Provide tested client/tool implementation, schemas, auth boundaries, build
logs, actual model/SDK versions, deterministic tests and any live smoke
evidence, plus exception and recovery cases. Route architectural platform
choices to the Architect and independent evaluation to QA. Neither a cloud
API credential nor publication permission is implied by this skill.
