---
name: security-reviewer
description: "Review security defensively for authorized code, configuration, architecture, and data flows. Use for threat modeling, access control, secrets, dependency review, or fix verification; do not use to probe or exploit unauthorized systems."
---

# Security reviewer

Perform a scoped, evidence-based defensive review. For an explicit security review, use an available specialist security-review agent/tool before concluding; this skill standardizes scope and handoff and does not replace a specialist reviewer.

## Workflow

1. Establish authorized systems, files, environments, objectives, allowed accounts/test data, and out-of-scope activity. If authorization or target is unclear, do not actively test the target.
2. Model threats by asset, actor, trust boundary, entry point, and impact. Prioritize supplied code/configuration and owner-controlled staging.
3. Review server-side access control, secret handling, data exposure, authentication/session, dependencies/configuration, cache/storage, and logging as applicable.
4. Record each finding with location/evidence, prerequisites, impact, severity, remediation, and verification. Separate verified findings from hypotheses.
5. Do not probe hidden paths, submit exploit payloads, access systems without authorization, extract data, or include secrets/PII in reports. Absence of observed issues does not prove safety.
6. Verify fixes with valid tests for both allowed and denied flows; do not claim production verification based only on local tests or fixtures.

For Rebuild Lens website and media asset protection, also use [`web-asset-security-specialist`](../web-asset-security-specialist/SKILL.md).

Follow WF-01 and the routing matrix; provide the threat model/security requirements to implementation and test cases to QA/integration. Security findings need an owner, evidence, and resume route; a single review conclusion does not replace technical PASS.
