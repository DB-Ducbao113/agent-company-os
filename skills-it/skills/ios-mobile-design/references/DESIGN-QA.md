# Automated design QA

Run checks against actual rendered evidence, not the intended component specification alone. The portable audit CLI is `scripts/design_qa.py`. The Flutter sample emits real logical geometry, RenderParagraph text clipping and size, resolved color pairs, and semantics labels from widget tests.

## Evidence and checks

| Rule | Required evidence | Meaning |
|---|---|---|
| bounds | Viewport and required-visible element rectangles | Element lies within the declared viewport (0.5 pt tolerance); scroll content is not assumed to fit one viewport |
| touch | Actual control render rectangle | Minimum dimension 44 logical points; verify real gesture hit testing separately |
| label | Accessibility node label | Nonempty label; VoiceOver traversal remains separate |
| text_clipping | RenderParagraph truncation and measured text/box sizes | No measured clipping in the sampled paragraph |
| typography | Actual font size and project minimum | Meets project threshold; not a universal font-size mandate |
| contrast | Resolved opaque foreground/background pair | WCAG ratio, typically 4.5:1 for normal text, 3:1 only for qualifying large text; complex backdrops need separate evidence |
| overlap | Explicit independent element pairs | No unintended intersection; never globally reject intentional layered layouts |
| spacing | Ordered element pair, axis, expected gap and tolerance | Measured gap matches the declared design token |
| consistency | Named element group and comparable field | Equal values for the declared shared role |
| icon | Actual glyph observation | Missing observation is NOT_VERIFIED; separately validate bundle font assets |

The QA sample uses 320, 390 and 430 logical-point widths, light and dark appearance, and 1×/2× text scale. These are widget-test viewports rather than physical iPhone measurements. It tests the metric card and two actions, not every screen or component. Use the same adapter on target screens with explicit safe content rectangles, semantic labels and expected token relationships.

## Run

From the skill root:

```sh
python3 scripts/design_qa.py flows
python3 -m unittest discover -s tests -v
cd components/flutter
flutter pub get
flutter analyze --no-pub
IOS_QA_GEOMETRY="$PWD/geometry.json" flutter test --no-pub --reporter expanded
cd ../..
python3 scripts/design_qa.py audit components/flutter/geometry.json --output geometry-audit.json --require-complete
```

The JSON input includes an evidence description and a screens array. Each screen has id, viewport [x,y,width,height], elements (id, bounds and applicable flags/measurements), optional non_overlapping, gaps, consistent and required_rules. A required rule without a finding yields NOT_VERIFIED. In strict mode both FAIL and NOT_VERIFIED return nonzero. Non-strict mode still reports every unknown. The result reports each individual finding, not only an aggregate.

For Flutter icon fonts, point the font check to the actual built flutter_assets directory:

```sh
python3 scripts/design_qa.py font /path/to/flutter_assets --family packages/cupertino_icons/CupertinoIcons
```

This checks FontManifest.json and nonempty asset bytes, not whether a particular glyph renders. Inspect the built app visually. The sample QA includes negative controls for insufficient size, overflow, overlap, spacing, blank labels, poor contrast, clipping, undersized type, invalid icons, inconsistent styles and missing evidence. A synthetic fixture is not runtime proof.

## Review discipline and limitations

Do not use screenshot-only heuristics to assert exact padding, font size, hit area or semantic correctness. A transparent or gradient surface requires measured compositing or a manual contrast review; missing measurements remain NOT_VERIFIED. Define required checks per screen from its approved design, and document omitted checks and scope. A complete result for one fixture does not prove the entire application.

Record observed defects with actual/expected values and evidence. Repair the underlying component, rerun the failed case and affected suite. Preserve earlier failure evidence. Review rendered screenshots for spacing, old branding, incorrect or repeated icons and unwanted diagnostic or provenance text; review actual icon assets and app-specific forbidden copy separately. Verify VoiceOver, keyboard focus, gestures, native permission interactions, motion, device performance, and product data effects on their appropriate runtime. Do not add QA labels to production UI.

## Phase 4 kit corrections

The measured sample exposed low normal-text contrast in the previous Flutter kit. The adaptive helper retains a proposed color when it passes and otherwise adjusts it towards black or white against the known opaque kit surfaces. Recheck project-specific themes and custom surfaces. The helper does not guarantee an arbitrary foreground works on unrelated or mixed backgrounds. The SwiftUI implementation was not changed or re-certified in this phase.

## Simulator-first UI/UX acceptance and large-text remediation

Use actual iOS simulator and Android emulator renders for visual, layout, text-size, theme, localization and interaction QA. Physical hardware is not a prerequisite for these visual checks. Do not conflate UI/UX acceptance with hardware sensor validation, haptic sensation, battery measurements or release frame pacing. When the owner explicitly defers a check, record DEFERRED with the reason, affected scope and evidence needed; exclude it from PASS counts. A reproducible defect is FAIL until repaired and rechecked, not DEFERRED merely because a fix is inconvenient.

At 200% text scale, allow content to reflow rather than shrinking text or forcing ellipses on navigation, critical controls, dates, and metric values. Measure localized labels at their actual slot widths and propagate adaptive dock height to scroll clearance. Use vertical filters or a one-column card grid when horizontal space is insufficient. Preserve semantic labels, action ownership, tab order and the approved platform appearance at normal text sizes.

For warning/status text, measure the actual rendered foreground/background pair. Prefer an opaque semantic surface if a translucent background cannot provide consistent contrast. Normal text targets 4.5:1 unless the project specifies a stricter applicable requirement.

Review actual captures even if the framework reports no overflow or exception. A painted overflow stripe, a word broken in an awkward place, an obscured control or a truncated meaningful label can survive a green integration test. Inspect all relevant configurations and keep before/after screenshots, measured text evidence and a narrow-width regression. Validate the actual visible viewport separately from scroll-reachable content; do not infer accessibility traversal from a static capture.

## Native glass accessibility and recovery states

For UIKit platform views embedded in Flutter, record **separately**: the on-screen artwork bounds, UIKit accessibility frame, XCUIElement `isHittable`, and an actual-coordinate gesture outcome. Increasing an accessibility frame or activating a button by coordinates does not prove `isHittable` or VoiceOver traversal. Retain strict test failures as FAIL; an explicit Flutter semantic dock when accessible navigation is requested may supply an independently testable fallback without pretending the native mode passed. Verify that the full semantic label and minimum touch region survive the fallback.

Reduce Transparency is distinct from Increase Contrast. When the platform preference can be observed, use an opaque surface and remove backdrop blur and native refraction for affected controls; respond to settings changes without replacing navigation or data state. Test the fallback in both appearances, including changing the setting during an active widget tree. If the simulator cannot emulate the exact OS setting, keep end-to-end toggle behavior NOT_VERIFIED while accepting only the tested code path.

Scrollable error, empty, and success states require explicit reachable actions. A lazy `ListView` may not instantiate an off-screen child until after scrolling: use bounded `scrollUntilVisible` or an equivalent scroll probe before asserting visibility. Test that an error/retry action is within the viewport above a floating dock at large text sizes, responds to a real tap, and dispatches once. Never place raw backend exceptions, stack traces, identifiers or internal debug messages in user-facing error copy. Keep original failures and repaired screenshots/receipts.
