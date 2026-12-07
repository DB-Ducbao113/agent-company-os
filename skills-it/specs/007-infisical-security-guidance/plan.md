# Implementation Plan: Infisical Security Guidance

**Branch**: `it-skills` | **Date**: 2026-03-16 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `specs/007-infisical-security-guidance/spec.md`

## Summary

Extend the existing `web-asset-security-specialist` skill with a concise Infisical reference and one English evaluation case. The reference will explain safe secret boundaries, scoped machine identities, workload-appropriate authentication, Universal Auth bootstrap credentials, rotation/revocation, and audit evidence using official Infisical documentation. This remains documentation and evaluation content; no account, credentials, dependency, or runtime integration is configured.

## Technical Context

**Language/Version**: Markdown and JSON; no runtime language
**Primary Dependencies**: Existing Agent Skills conventions, current security skill/evals, Spec Kit 1.3.2 artifacts, official Infisical documentation
**Storage**: N/A — no application or service data is created
**Testing**: Parse the complete eval JSON; validate unique case ID and required fields; resolve the new relative link; inspect the reference against REQ-001–REQ-008; scan only newly authored prose for Vietnamese-specific diacritics and credential patterns
**Target Platform**: Skills IT documentation on the Agent Company OS `it-skills` branch
**Project Type**: Agent skill documentation and evaluation
**Performance Goals**: N/A — no runtime behavior
**Constraints**: Do not alter the source repository; do not use or emit real credentials; verify product-specific claims against official docs; do not imply that a live Infisical deployment was tested; preserve unrelated existing Vietnamese content
**Scale/Scope**: One existing skill update, one English reference, one English eval case, and the feature's Spec Kit/workflow records

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- Spec Kit SDD stages are followed in dependency order; the user approved Gate 0 scope before planning.
- New guidance is evidence-based and distinguishes official product behavior from recommendations and environment-specific decisions.
- No real secrets, live account, runtime integration, or external installation is in scope.
- Existing source files and unrelated content remain unchanged; new skill prose and eval content are English.
- Security Gate 4 must define requirements and QA handoff before implementation; code review, integration, and QA remain independent.

**Pre-research result**: PASS. No constitution exception is required.

## Project Structure

### Documentation (this feature)

```text
specs/007-infisical-security-guidance/
├── spec.md
├── plan.md
├── research.md
├── quickstart.md
├── tasks.md
└── checklists/
    └── requirements.md
```

No `data-model.md` or `contracts/` are generated: this documentation-only feature creates no runtime entities or external interface.

### Skill package

```text
skills/web-asset-security-specialist/
├── SKILL.md
├── evals/evals.json
└── references/
    └── infisical-secret-management.md
```

**Structure Decision**: Keep the Infisical content in the existing security skill package so the established router and role identity remain unchanged. The new reference owns detailed provider guidance; `SKILL.md` will add only a focused trigger and link.

## Implementation Phases

1. Complete Security Gate 4: review official sources, identify applicable threats and controls, and hand mandatory content checks to QA.
2. Update the existing skill with a concise link/trigger, create the English Infisical reference, and add one focused eval case.
3. Validate the reference against the security handoff and product docs; parse eval JSON, verify the link and new prose, and scan for credential patterns.
4. Update Skills IT workflow records and the integration note only after the content checks pass; then stage the complete approved subtree for independent review.

## Risks and Mitigations

| Risk | Mitigation |
|---|---|
| Static Universal Auth credentials become a new bootstrap secret | Explain the credential boundary, use workload-appropriate auth, protect/expire credentials, and restrict trusted IPs after checking current deployment settings |
| Broad identity scope grants unrelated access | Prefer project scope and minimum roles; use organization scope only when cross-project access is needed |
| Rotation assumptions cause an outage | Distinguish dual-phase and single-phase provider behavior; verify consumer adoption and plan maintenance for single-phase rotation |
| Product behavior changes across versions or hosting models | Cite official docs and require verification against the selected deployment/version |
| Secret appears in a client bundle or log | Explicitly prohibit client/repository/chat/log exposure and require a server-side authorization boundary |
| Guidance is mistaken for a completed deployment | State that no account, identity, secret, configuration, or live integration is created or tested |

## Post-Design Constitution Check

**Result**: PASS. The design stays within skill/eval documentation, follows the existing role and handoff, uses official references, and does not add a credential-bearing or runtime integration path.
