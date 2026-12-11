---
name: gemini-model-development
description: Build and verify applications using Google's Gemini API, Gemini Live API, structured multimodal generation and Google Gen AI SDK. Use for Gemini model integrations, streaming, tool/function calling, audio/video/image inputs, grounding, caching, safety settings, API migration and Gemini CLI skill-compatible development. Select the correct direct Gemini API or Google Cloud hosted Gemini environment with verified documentation.
---

> Agent Company OS unified policy: this is a specialist owned by `developer` (Gate 5). Follow the root [AGENTS.md](../../../AGENTS.md) and [unified workflow](../../../workflow/UNIFIED-SKILLS.md). The core owner and Orchestrator retain gate authority. Use this capability only within the routed scope; do not start a second workflow, approve a gate, or publish independently.

# Gemini Model Application Development

## Requirements and environment

Read the approved model-use requirements, user data classification, allowed
third-party processing, security constraints, intended SDK language, existing
dependencies, response latency and usage budgets. Identify whether the
application uses the **Gemini Developer API** or Gemini through Google Cloud;
authentication, quotas, model availability and regional controls differ.
No model name, API version, available modality or pricing from a snapshot is
assumed current: retrieve official documentation when selecting a real target.

## Implementation

1. Locate the app's existing model client, streaming stack, tool handler and
   authentication mode. Keep secrets server-side; do not embed API keys into
   frontend JS, generated assets or client logs.
2. Inspect the appropriate [Gemini API development guide](../../../vendor/enterprise-skill-references/gemini-skills/skills/gemini-api-dev/UPSTREAM.md),
   [Gemini Live API guide](../../../vendor/enterprise-skill-references/gemini-skills/skills/gemini-live-api-dev/UPSTREAM.md) or
   [Google Cloud Gemini integration guide](../../../vendor/enterprise-skill-references/google-skills/skills/cloud/gemini-api/UPSTREAM.md).
   Check live V1/V2 SDK APIs and use the existing dependency version unless
   an upgrade is authorized.
3. Specify exact input types and limits, schemas for structured outputs,
   function declarations, tool authority, retries, deadlines, budget caps,
   failure handling and content-safety requirements. Grounding or generated
   citations must distinguish retrieved evidence from model text.
4. Implement one vertical slice at a time: ordinary request, streaming
   transitions, tool call, cancellation, token/cost reporting, error and
   fallback. For Live API, separately test reconnection, audio frame
   boundaries, session expiry, latency, permissions and interruption.
5. Do not replay a timed-out non-idempotent request without first inspecting
   its receipt or remote state. Never call an advertised tool merely because
   generated model text asks for it; validate schema, tenant scope and
   authorization on the server.
6. Write realistic positive/negative tests with deterministic mock transport,
   schema checks, malformed responses, timeout/rate-limit handling, tool
   misuse and redacted logging; where credentials are connected and the
   scope allows, run actual live smoke and record the observed SDK/model ID.
7. Handoff source, prompt/template revisions, request/response schema,
   model/SDK version, evidence of streamed and non-streamed behavior,
   accessibility impact, token/cost measurements and explicit limits to
   code review, integration and QA.

## References and boundaries

- [Gemini CLI companion](../../../vendor/enterprise-skill-references/gemini-skills/skills/gemini-api-cli/UPSTREAM.md)
- [Gemini Developer API](https://ai.google.dev/gemini-api/docs)
- [Gemini Live API](https://ai.google.dev/gemini-api/docs/live)
- [Pinned Google provider catalog](../../../skills-index/OFFICIAL-SOURCE-CATALOG.json)

This skill adds Gemini-specific engineering knowledge; it does not register
another orchestrator, install the Stitch/Gemini MCP, authorize billable API
calls or claim cloud credentials exist. The Orchestrator owns the parent task.
