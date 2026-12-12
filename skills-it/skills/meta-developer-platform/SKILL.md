---
name: meta-developer-platform
description: Integrate, verify and troubleshoot Meta developer APIs including WhatsApp Business Platform, Facebook/Instagram Graph API, Messenger, app review, webhook delivery, token scopes and rate limits. Use for actual Meta-connected applications, account/API permissions and integration defects, following Meta's official agentic tools without assuming authenticated access.
---

> Agent Company OS unified policy: this is a specialist owned by `integration-engineer` (Gate 6). Follow the root [AGENTS.md](../../../AGENTS.md) and [unified workflow](../../../workflow/UNIFIED-SKILLS.md). The core owner and Orchestrator retain gate authority. Use this capability only within the routed scope; do not start a second workflow, approve a gate, or publish independently.

# Meta Social Developer API Integration

## Inputs and auth boundaries

Identify the actual Meta product, app ID, business/phone/page IDs,
environment, requested API version, app mode, verified permissions,
approved data types, webhook subscriptions and API authorization source.
Keep access tokens and app secrets in private server-side storage; do not
print them, paste them into issue reports or assume they are available.
Meta's `agentic-tools` repo contains optional MCP integrations: **being able
to read its skills does not authenticate a Meta API or grant access**.

## Integration workflow

1. Choose only the relevant official
   [Meta API integration guide](../../../vendor/enterprise-skill-references/meta-agentic-tools/plugins/devtools/skills/api-integration/UPSTREAM.md)
   and validate the currently supported Graph API version, permission names,
   review criteria and quotas against official documentation.
2. Verify the source app identity, development/live mode, system-user/
   delegated token type, least-privilege scopes, expiration and tenant
   ownership. App review and business verification are external gates:
   record eligibility rather than fabricate a completed approval.
3. Confirm exact endpoint/version/fields, webhook event types, paging,
   pagination cursors, idempotency keys, request signing and privacy
   policy. Validate webhooks with the correct signature, deduplicate
   events, bound retries and handle out-of-order delivery.
4. Implement the smallest contract-complete flow. Guard each server-side
   action with current permission and valid external resource identity;
   apply rate-limit/backoff and error classification, not infinite retries.
5. Reproduce and test auth expiration, revoked permissions, malformed
   webhook payloads, request signature failures, network interruptions,
   tenant mismatch, duplicate notifications and real API error cases.
   See [Meta webhook debugging](../../../vendor/enterprise-skill-references/meta-agentic-tools/plugins/devtools/skills/debug-webhooks/UPSTREAM.md).
6. For WhatsApp, read the
   [WhatsApp business integration reference](../../../vendor/enterprise-skill-references/meta-agentic-tools/plugins/devtools/skills/whatsapp-business-integration/UPSTREAM.md)
   and verify current template/business messaging restrictions and
   opt-in requirements; do not send real messages without authorization.
7. Record a field-by-field FE/BE/Meta API matrix, request/response receipts
   with redaction, external permission state and actual end-to-end evidence.
   Route auth/security issues to Gate 4 and production publishing to Gate 8.

## Official sources

- [Meta Agentic Tools](https://github.com/meta/agentic-tools)
- [Meta developer documentation](https://developers.facebook.com/docs/)
- [Pinned Meta references](../../../skills-index/OFFICIAL-SOURCE-CATALOG.json)

This skill adds integration checks within Gate 6, not a Meta account
installer, payment permission or alternate agent authority.

## Handoff

Submit the Meta API permission and field contract, checked webhook/event
reconciliation, executed test-mode evidence with all credentials redacted,
documented external app-review blockers and precise recovery actions. The
Integration owner and Orchestrator route any security defects or release
conditions through their canonical gates without claiming live Meta access
from the presence of a downloaded guide.
