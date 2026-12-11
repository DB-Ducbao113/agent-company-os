---
name: stripe-payments-integration
description: Integrate and verify Stripe APIs for payment flows, webhooks, subscriptions, billing, refunds and connected accounts. Use for authorized Stripe-backed product features, server-side payment state transitions, idempotent retries, billing portal and production checkout reconciliation under strict security, customer privacy and independent test gates.
---

> Agent Company OS unified policy: this is a specialist owned by `integration-engineer` (Gate 6). Follow the root [AGENTS.md](../../../AGENTS.md) and [unified workflow](../../../workflow/UNIFIED-SKILLS.md). The core owner and Orchestrator retain gate authority. Use this capability only within the routed scope; do not start a second workflow, approve a gate, or publish independently.

# Stripe Payments and Billing Integration

## Mandatory safety and scope

Read the user-approved payment feature, commercial policies, applicable
region/currency, legal/privacy requirements, account mode, checkout path,
existing source-of-truth ledger and reserved financial decisions. Payment
work changes real money or sensitive customer data: invoke the canonical
Security Gate 4 and preserve separate QA and publication authority. No real
charge, refund, account creation, paid action or transaction is authorized
merely because the skill is selected.

## Integration plan

1. Match requirement IDs to the current
   [Stripe official skills](../../../vendor/enterprise-skill-references/stripe-ai/providers/agent-plugins/plugin/skills/stripe-best-practices/UPSTREAM.md),
   product-specific docs and target API version; never assume a deprecated
   field or endpoint is supported. Consult the
   [Stripe implementation planner](../../../vendor/enterprise-skill-references/stripe-ai/providers/agent-plugins/plugin/skills/stripe-implementation-planner/UPSTREAM.md)
   for the relevant flow.
2. Inventory money-moving transitions: intent, authenticated customer,
   item/price ownership, server-side amount/currency, discounts, capture,
   refunds, subscriptions and asynchronous failure/reversal. Never trust
   client-supplied prices, Stripe IDs or status claims without server-side
   verification and account ownership checks.
3. Use private API keys only on the backend and published-key/token
   handling strictly as documented. Verify webhook signatures using the
   raw body and configured secret. Define duplicate/out-of-order event
   deduplication, persistent idempotency, delayed confirmation and safe
   replay/reconciliation of uncertain network outcomes.
4. Implement deterministic backend state transitions before UI signals;
   model pending/requires_action/confirmed/failed/canceled/refunded paths
   based on the actual Stripe API version. Record exact event/transaction
   identities, not raw cardholder information.
5. Test in the permitted sandbox/test mode: normal checkout, rejected
   payments, 3DS/SCA when applicable, delayed webhooks, duplicates,
   retries, partial failures, refunds, cancellations and permissions.
   Cross-check local ledger against actual Stripe test objects and
   independently review all financial/security rules. Mock-only tests
   do not prove live payment integration.
6. For production use, require explicit publication/risk authority,
   restricted keys, webhook endpoint verification, monitoring, alerting,
   reconciliation/reporting and rollback/incident procedures. Distinguish
   Stripe platform readiness from business/legal approval.

## Handoff and references

Submit a Stripe API field contract, state diagram, signed-webhook
verification evidence, idempotency test receipts, security/privacy
review matrix, test-mode ledger reconciliation, next production gate
and unverified limits. Meta/Cloudflare/AWS platform skills may be
selected for affected infrastructure only; this specialist does not
create an additional workflow.

Sources: [stripe/ai](https://github.com/stripe/ai),
[Stripe API docs](https://docs.stripe.com/api) and
[pinned official catalog](../../../skills-index/OFFICIAL-SOURCE-CATALOG.json).
