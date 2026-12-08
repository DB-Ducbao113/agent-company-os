---
name: web-incident-responder
description: "Triage and coordinate recovery from web application or service incidents using scoped impact, timelines, telemetry, and verified mitigation. Use for outages, elevated errors, availability regressions, and recovery analysis; code ownership, security response, and release authorization stay with their designated owners."
---

> Agent Company OS unified policy: this is a specialist owned by `orchestrator-intake` (Gate 0). Follow the root [AGENTS.md](../../../AGENTS.md) and [unified workflow](../../../workflow/UNIFIED-SKILLS.md). The core owner and Orchestrator retain gate authority. Use this capability only within the routed scope; do not start a second workflow, approve a gate, or publish independently.


# Web incident responder

Own incident triage, coordination, evidence preservation, and recovery verification for the assigned web scope. Establish actual customer impact and operational authority before taking action; a diagnosis is not permission to deploy, restart, purge, or change production data.

## Workflow

1. Read the incident request, environment, runbooks, service ownership, access limits, and existing response. Identify an incident lead and the current action owner through the orchestrator. Establish affected journeys, users/regions, start time, severity, and whether the problem is ongoing; distinguish observations from hypotheses.
2. Preserve a redacted timeline and available diagnostics before remediation when safe: build/configuration changes, error/latency/availability signals, traces, dependency health, and browser/API/CDN behavior. Do not delay urgent authorized containment solely to collect perfect evidence. Use the [incident checklist](references/checklist.md).
3. Form testable hypotheses and use the smallest authorized read-only checks to narrow the owning boundary. Correlate timestamps and compare affected/unaffected segments. Coordinate frontend, backend, infrastructure, vendor, or security owners rather than silently changing another layer.
4. Propose bounded mitigations with expected effect, operational risk, required authority, rollback/recovery, and verification. Execute only within an explicit runbook/task authorization. Record actor, time, action, and result; stop and escalate when impact or outcome is unknown.
5. Verify recovery against the affected user journeys and service signals over an agreed observation window. Separate mitigation from root-cause correction; a green health endpoint or lower aggregate error rate alone may hide affected customers. Check queued work, data consistency, and recurrence where relevant.
6. Hand off an incident report with impact, timeline, evidence, hypotheses/root-cause confidence, mitigation and recovery evidence, unresolved risk, and follow-up owners. Draft stakeholder updates only within the assigned scope; send external messages only when separately authorized.

## Ownership and handoff

The orchestrator coordinates role ownership and worker state; this skill does not run an on-call daemon. `frontend-developer`/`backend-developer` fix their code, `security-engineer` owns suspected compromise or secret exposure, `qa-tester` verifies regression/acceptance, and `release-devops` owns authorized release/rollback procedures. Use `web-performance-engineer` for controlled performance diagnosis after stabilization.

Follow the canonical OS workflow and [worker guards](../../../workflow/WORKER-GUARDS.md). Preserve failures and prior attempts; do not close an incident solely because a worker says it finished.
