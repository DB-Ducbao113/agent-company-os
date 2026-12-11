# Web incident response checklist

## Declare scope and establish control

- Identify the incident lead, operational action owners, authorized environment/runbooks, communication route, and update cadence. Record who may approve disruptive mitigation.
- State the affected customer journeys and segments, onset time, current impact, severity, and evidence gaps. Do not assume a visible UI failure means the frontend owns the cause.
- Preserve relevant current evidence with timestamps and build/configuration identities. Redact credentials, cookies, signed URLs, customer payloads, and personal data.

## Diagnose and mitigate

- Compare affected and unaffected regions, versions, routes, or dependencies using the smallest authorized probes. Keep each hypothesis, supporting/contradicting evidence, owner, and next check visible.
- Before a restart, deployment, CDN/cache purge, traffic change, or data repair, establish specific authority, blast radius, stop conditions, and rollback/recovery. A general review request does not authorize operational changes.
- Track each action and its result in the timeline. Avoid simultaneous conflicting mitigations; if an operation's result is unknown, investigate before retrying it.
- Suspected compromise, credential leakage, or unauthorized access requires the security owner and its evidence-preservation constraints.

## Verify and follow up

- Confirm affected journeys and relevant service indicators recover, including important customer segments; agree an observation window and recurrence criteria.
- Check resulting backlog/data consistency where relevant. Mark absent telemetry or unavailable environments as unverified rather than inferring recovery.
- Separate temporary mitigation, supported root cause, contributing conditions, and unresolved hypotheses. Record prevention work with owners and verification criteria; use a blameless, evidence-based report.

## Official references

- [Google SRE Workbook: Incident Response](https://sre.google/workbook/incident-response/): coordination, clear roles, and incident handling examples.
- [Google SRE Workbook: Postmortem Culture](https://sre.google/workbook/postmortem-culture/): learning and follow-up after incidents.

These practices guide the response; they do not grant access, operational authority, or permission to message stakeholders.
