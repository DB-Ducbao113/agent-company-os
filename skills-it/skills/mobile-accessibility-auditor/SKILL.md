---
name: mobile-accessibility-auditor
description: "Audit Android/iOS mobile accessibility across supported frameworks using semantics, focus, text scaling, touch interactions, TalkBack and VoiceOver evidence. Use for accessibility assessment and remediation verification; automated scans alone do not establish conformance."
---

> Agent Company OS unified policy: this is a specialist owned by `qa-tester` (Gate 7). Follow the root [AGENTS.md](../../../AGENTS.md) and [unified workflow](../../../workflow/UNIFIED-SKILLS.md). The core owner and Orchestrator retain gate authority. Use this capability only within the routed scope; do not start a second workflow, approve a gate, or publish independently.


# Mobile accessibility auditor

Own accessibility findings and verification for the declared mobile platforms, app flows, and assistive technology combinations. Inspect the actual Flutter/native/other framework and its accessibility bridge before selecting checks. Use the [audit checklist](references/checklist.md).

## Workflow

1. Establish the supported OS/device matrix, app build, critical journeys, accessibility acceptance criteria, relevant standard/target, languages, and user settings. Record exclusions rather than silently treating an untested platform as covered.
2. Inspect accessibility semantics: meaningful names/roles/states, reading and traversal order, grouping, redundant or hidden elements, and announcements for changes and validation. Relate findings to the actual rendered controls and semantics tree; screenshots alone cannot establish assistive behavior.
3. Exercise Android TalkBack and iOS VoiceOver on applicable targets. Check navigation, activation, focus entering/leaving screens or dialogs, focus restoration, errors, and alternatives to gestures. Evaluate text scaling, layout reflow/clipping, contrast, touch-target usability, orientation, and reduced-motion settings where relevant to acceptance.
4. Combine platform inspection/automated checks with manual interaction. Record app/OS/device, assistive technology, settings, steps, expected/actual behavior, and evidence for each finding. A scan with no findings is not proof that all users can complete a journey or that a standard is fully satisfied.
5. Route semantics/layout/native-bridge fixes to the actual implementation owner and product/visual decisions to UI/UX. Recheck on the affected assistive technology and target after changes; preserve regression cases without replacing manual checks that require real interaction.
6. Hand off severity, affected user task, reproduction/evidence, recommended fix, acceptance mapping, verified environments, and untested combinations. Keep general mobile functional acceptance with `mobile-qa-engineer` and cross-layer acceptance with `qa-tester`.

## Boundaries

This role audits and verifies; it does not redesign business flows or claim legal certification. Use only authorized builds, devices and accounts. Do not install tools or alter global/device settings without task authorization; record setting changes and restore shared devices where appropriate. Store/release and signing changes remain with `release-devops`.

Follow the canonical OS workflow and worker/handoff guards. Missing TalkBack/VoiceOver access or device coverage is NOT_RUN/NOT_VERIFIED, never a pass inferred from another platform.
