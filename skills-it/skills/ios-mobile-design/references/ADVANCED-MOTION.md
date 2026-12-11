# Advanced motion and gesture library

The following are original reference implementations for the design kit, not measured Apple animation constants or captured third-party animations. Use them only when the approved product interaction requires the behavior. Preserve the existing router, state model, theme, localization and platform settings.

| ID | Pattern | Flutter | SwiftUI |
|---|---|---|---|
| M09 | Two-position spring drag and snap | IosSpringToggle, AdvancedMotion.spring | IOSSpringToggle, IOSAdvancedMotion.spring |
| M10 | Swipe to reveal an explicit action | IosSwipeReveal | Native List swipeActions with full-swipe commit disabled |
| M11 | Shared element | IosSharedElement with Hero and route identity | IOSSharedTile with matchedGeometryEffect, in-place expansion |
| M12 | Scroll-linked accent | IosScrollAccent, ScrollController in demo | IOSScrollAccent, GeometryReader in demo |
| M13 | Shape morph | IosMorphControl, AnimatedContainer | IOSMorphControl, native glassEffectID in GlassEffectContainer |
| M14 | Selection haptic | iosSelectionFeedback | UISelectionFeedbackGenerator via iosSelectionFeedback |

## Interaction contracts

- M09: normalized travel 0–1, mass 1, stiffness 240, damping 26. Flutter snaps using the midpoint or a release velocity magnitude of at least 0.8 travel units per second; velocity is bounded to ±4 for the spring. The parent owns selection, and accepts a synchronous request through the next rebuild; a rejected request restores the previous position without feedback. Cancel restores committed selection; external changes interrupt the animation. SwiftUI uses predicted end translation; do not claim identical trajectories across frameworks. Both include a visible non-drag control. Reduced Motion disables automatic settling animation, but user-controlled movement remains possible.
- M10: Flutter reveals the action on release after a 36 pt directional displacement, not a finger-tracking native row animation; RTL direction is mirrored. Cancel does not commit. Native SwiftUI uses trailing swipeActions. No full-swipe commit, and a visible alternative is present. Destructive actions require a project-defined confirmation.
- M11: stable, unique shared element IDs; never reuse one tag for multiple elements in the same route. Flutter demo uses a Cupertino route with Hero and an immediate route fallback under Reduce Motion. SwiftUI demonstrates in-place matched geometry, not a native cross-route zoom transition. Keep normal back navigation available. Verify focus and rapid push/pop in the target app.
- M12: decorative accent only, bounded scale 1.0 to 0.92 over 160 logical points; no hidden content or scroll locking. Reduced Motion yields identity. Do not apply to essential interactive targets or text that needs full-size readability. Measure geometry in the actual scroll coordinate space.
- M13: animate between a compact and expanded control, keeping the action available. Flutter interpolates geometry; it is not native Liquid Glass. SwiftUI uses GlassEffectContainer and glassEffectID on iOS 26 or newer, with an opaque fallback for older OS, Reduce Transparency, increased contrast or Reduce Motion. These APIs compile against the installed SDK; actual native transition behavior needs runtime interaction tests.
- M14: optional selection feedback for an accepted discrete change, not continuous drag updates. Flutter test checks the platform request, not physical vibration. SwiftUI delegates to UIKit. Never treat haptics as the only indication of a state change.

## Implementation and validation

Flutter source: `components/flutter/lib/advanced_motion.dart`. Demo entry point: `components/flutter/example/lib/motion.dart`. Native source: `components/swiftui/IOSAdvancedMotion.swift`; compile with `MotionDemo.swift` for an isolated app. Exclude the demo's @main entry point from production targets.

Use the existing component library and run its full regression tests. The advanced motion tests exercise drag release/cancel, controlled state rejection, external interruption, Reduce Motion, swipe direction, geometry interpolation, bounded scroll accent, HeroMode fallback, and mocked platform haptic dispatch. Test actual app-specific navigation, scrolling conflicts, focus, accessibility and physical feedback separately. Simulator launch screenshots do not prove animation timing or gesture performance. Record beginning, intermediate and final geometry where it can be measured; do not infer frame rate from a test clock.

## Official references

- Apple Liquid Glass custom views: https://developer.apple.com/documentation/swiftui/applying-liquid-glass-to-custom-views
- Apple GlassEffectContainer: https://developer.apple.com/documentation/swiftui/glasseffectcontainer
- Apple HIG Motion: https://developer.apple.com/design/human-interface-guidelines/motion
- Flutter SpringSimulation: https://api.flutter.dev/flutter/physics/SpringSimulation-class.html
- Flutter Hero: https://api.flutter.dev/flutter/widgets/Hero-class.html
- Flutter HapticFeedback: https://api.flutter.dev/flutter/services/HapticFeedback-class.html

## Review record

For every applied pattern record intent, ID, start and end states, input source, cancellation, external-state ownership, accessibility alternative, Reduce Motion behavior, actual SDK support, and test evidence. Keep evidence in the design or QA artifact, not in product UI.
