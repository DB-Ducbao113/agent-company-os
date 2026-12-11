---
name: ios-mobile-design
description: "Research and design native-feeling iPhone interfaces using public shipped-app screenshots, Apple Human Interface Guidelines, platform-aware layout, navigation, materials, typography, motion, and accessibility. Use for iOS mobile design, Liquid Glass, mobile visual reference collection, iPhone screens, and iOS-specific UI review; pair with Flutter or native implementation only when code is in scope."
---
 
> Agent Company OS unified policy: this is a specialist owned by `ui-ux-design` (Gate 3). Follow the root [AGENTS.md](../../../AGENTS.md) and [unified workflow](../../../workflow/UNIFIED-SKILLS.md). The core owner and Orchestrator retain gate authority. Use this capability only within the routed scope; do not start a second workflow, approve a gate, or publish independently.

# iOS mobile design

## Scope
Design iPhone experiences from verified references while preserving product identity and architecture. Use this specialist for visual research, layout, interaction, component specifications, adaptive iOS appearance, and visual review. Pure business logic, backend work, and Android-only designs do not activate it. The existing UI/UX owner retains demo approval and final design artifacts; Flutter/native developers implement the approved spec and mobile QA verifies actual behavior.

## Required inputs
- Approved scope, user flows, existing product tokens, supported iOS versions and framework/SDK.
- Current screenshots or prototype when redesigning; screen states, device widths, localization and accessibility requirements.
- Reference corpus: read [source guide](references/SOURCES.md), [pattern catalog](references/PATTERNS.md), [screen recipes](references/SCREEN-RECIPES.md), [observed app patterns](references/OBSERVATIONS.md), and [implementation and review](references/IMPLEMENTATION.md). Search the [portable reference index](references/reference-index.json) or a local image library using [collection workflow](references/COLLECTION.md). If a reference cannot be viewed, label it unavailable and select another; never invent an observation.
- Reusable implementation: read [component library](references/COMPONENT-LIBRARY.md) and [motion library](references/MOTION-LIBRARY.md) for iOS component and interaction work. The bundled Flutter and SwiftUI source is a starting point when an equivalent project component does not exist.
- For advanced gesture, spring, shared element, scroll-linked effects, shape morphing and haptics, read [advanced motion](references/ADVANCED-MOTION.md). Require cancellation, an accessible alternative, controlled state ownership and a reduced-motion path for applicable custom effects.
- For buttons, icon controls and navigation actions, read [clicky press feedback](references/CLICKY-PRESS.md). Verify visible response on touch down, stable hit targets, cancellation, release, disabled/busy behavior and Reduce Motion; preserve existing platform feedback without duplicate haptics.
- For multi-screen work, read [user flow library](references/USER-FLOWS.md). For evidence-based QA, read [automated design QA](references/DESIGN-QA.md) and run the applicable checks on the target's actual render output.
- For design systems, use the local [portable token manifest](design-system/tokens.json), framework components and running prototypes. Figma is not required and must not be a prerequisite when the owner excludes it. If the project selects distinct iOS and Android presentations, read [dual-platform architecture](references/DUAL-PLATFORM.md) and [performance contract](references/PERFORMANCE-CONTRACT.md). Do not duplicate application or sensor state.
- For final implementation validation, read [visual regression and device verification](references/FINAL-VALIDATION.md). Execute applicable checks rather than ending at a roadmap or a design-tool limitation.

## Workflow
1. Establish platform version and constraints; distinguish system behavior, design recommendations, reference observations and project decisions. Use the latest applicable HIG and the target deployment version, not a blanket latest-OS appearance.
2. Inspect at least three shipped products relevant to the screen or flow. Use real reference IDs, source pages, image filenames and capture dates; document layout, hierarchy, navigation, typography, density, color/material and visible interactions. Marketing screenshots cannot prove a complete interaction, error handling or accessibility.
   - Search by the actual interface task (such as "map sheet", "analytics chart", "form keyboard" or "navigation list"), select examples from distinct apps, exclude marketing-only references, and open each image at full available resolution. Use the v4 iPhone shelf as the primary corpus and the broader v3 lookup corpus for additional candidates. A tagged image is a discovery aid, not proof that a design decision is suitable.
   - For each reference, record visible evidence, transferable principle, project adaptation, rejected elements, and any state or behavior that remains unverified. Never introduce unrelated logos, promotional copy, screenshot frames, evidence metadata or decorative debug labels into the product UI.
3. Choose a single visual direction. Preserve product tokens; map decisions to a reference or HIG, explain what is adapted and what is rejected. Structure the screen before styling: content, actions, navigation, scroll behavior and safe areas.
4. Create a main-screen demo before detailed design and follow the owner's approval checkpoint. Do not treat a mood board as the approved demo.
5. Specify default, loading, empty, error and success states plus applicable offline, permission, disabled and destructive states. Include keyboard, dark/light, Dynamic Type, Reduce Motion, Reduce Transparency, VoiceOver, RTL/localization and supported device sizes.
   - Map screen transitions to the flow catalogue and actual domain state, document recovery and explicit confirmations, and test side effects independently of simulated UI state.
6. Produce measurements in logical points, semantic typography, colors for both appearances, component states, motion intent and alternatives. Distinguish measured reference geometry from proposed project tokens. Apply platform components where possible; custom glass requires a legible fallback.
   - Map applicable screen components and motion IDs to the existing implementation or the reusable kit. Preserve the project theme and state model. Check actual runtime icon assets, interruptible motion, disabled controls and reduced-motion paths; do not infer native Liquid Glass support from a translucent Flutter surface.
   - For motion IDs M09–M14, document gesture thresholds and release behavior, intermediate geometry, haptic policy and platform-specific limits. Test actual input and interruption rather than relying on a final screenshot.
7. Handoff a design spec and reference trace to the existing implementation owner. For Flutter, read the platform notes before translating to widgets; do not introduce architecture or packages solely to mimic iOS. QA must inspect rendered results on the declared device matrix.
   - Run the applicable design QA rules using measured bounds, typography, contrast and semantics. Require explicit rule coverage, preserve failure evidence and recheck fixes. Do not claim full-screen or device coverage from the sample matrix.
   - For dual-platform work, verify only the chosen shell is instantiated, retain one shared provider graph and sensor engine, and profile baseline/candidate on comparable physical devices. Do not certify runtime performance from a widget test or a static source review.
   - Preserve approved golden images and negative controls, collect actual renderer evidence, and verify one bounded integration on existing project code when authorized. Scope every result to its environment. Continue independent work around blockers; do not claim a product release or physical measurement when the corresponding evidence is missing.

## Output and acceptance
Contribute to `03-design.md` with reference IDs, screen anatomy, decision table, state matrix, token mapping, demo location, interaction specification, accessibility checklist and implementation handoff. Use [review checklist](references/IMPLEMENTATION.md) and record evidence or NOT_VERIFIED per item. Do not claim pixels, motion or assistive behavior was tested from a screenshot alone. Link the research corpus; do not bundle third-party images in distributable skill archives without permission.

For a research-only assignment, deliver the source catalogue, verified screenshots where permitted, and visual observations; no product approval or implementation claim.
