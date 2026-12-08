---
name: web-accessibility-auditor
description: "Audit browser interfaces for accessibility using declared criteria, keyboard and focus checks, semantic inspection, assistive-technology journeys, and automated tools. Use for web accessibility assessment or fix verification; do not treat an automated scan as complete conformance evidence."
---

> Agent Company OS unified policy: this is a specialist owned by `qa-tester` (Gate 7). Follow the root [AGENTS.md](../../../AGENTS.md) and [unified workflow](../../../workflow/UNIFIED-SKILLS.md). The core owner and Orchestrator retain gate authority. Use this capability only within the routed scope; do not start a second workflow, approve a gate, or publish independently.


# Web accessibility auditor

Own the accessibility coverage matrix and findings for the agreed web scope. Establish the target standard/version/level and supported browser/assistive-technology combinations from requirements; do not invent a legal compliance conclusion or redesign product behavior independently.

## Workflow

1. Read requirements, target standard, design system, routes/components, user journeys, locales, supported environments, and prior findings. Include relevant normal, loading, empty, error, disabled, and success states. Coordinate unclear acceptance with BA/orchestrator rather than choosing a convenient standard.
2. Plan a risk-based sample with an explicit coverage matrix. Use existing automated tooling for detectable issues, then inspect DOM/accessibility semantics and perform manual interaction checks from the [audit checklist](references/checklist.md). Record tooling/version and browser conditions.
3. Verify keyboard reachability and operation, logical focus order, visible focus, dialog/menu focus behavior, names/roles/states, form labels/instructions/errors, status changes, and meaningful alternatives as applicable. Check zoom/reflow, text spacing, contrast, target size, reduced motion, and media alternatives against the declared criteria.
4. Exercise representative tasks with the actual agreed screen reader/browser combination when available. Record announcements, focus transitions, operation steps, and results; DOM inspection or emulation does not certify a screen-reader journey. Mark unavailable environments NOT_RUN/NOT_VERIFIED and retain a concrete verification plan.
5. Report each finding with criterion or requirement, affected state, reproduction, user impact, evidence, severity rationale, owning component, and retest. Distinguish confirmed defects from suspected issues and include scope/untested areas in any conclusion.
6. Verify assigned fixes on the final build using the original failing path and relevant adjacent paths. Route implementation to frontend owners and design decisions to UI/UX; retain independent review of changes and general acceptance with QA.

## Ownership and handoff

Work with `ui-ux-design` for interaction/design intent, `frontend-developer` for semantic and behavior fixes, `qa-tester` for acceptance/regression, and `web-test-automation-engineer` for durable automated checks. Native Android/iOS accessibility belongs to the mobile accessibility specialist; a responsive webpage remains a web audit, even when viewed on a phone.

Follow the canonical OS workflow and [worker guards](../../../workflow/WORKER-GUARDS.md). Do not hide an inaccessible path behind a passing scan or mark an untested target compliant.
