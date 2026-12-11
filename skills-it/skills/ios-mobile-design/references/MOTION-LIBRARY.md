# Motion and interaction library

Motion should communicate cause, state, hierarchy or spatial relationships. Prefer framework-native transitions for navigation and presentations. The custom values below are original kit defaults for prototypes and must not be represented as measured Apple timing constants.

| ID | Behavior | Trigger and endpoints | Flutter | SwiftUI | Reduced motion |
|---|---|---|---|---|---|
| M01 | Press feedback | Touch down → activation or cancellation | CupertinoButton built-in | Button built-in | Platform-managed; verify actual behavior |
| M02 | Segmented selection | Old selection → new selection and content | CupertinoSlidingSegmentedControl | Picker segmented | Platform-managed; custom content switches immediately |
| M03 | Content crossfade | Old state → new state; interruptible | IosStateTransition / AnimatedSwitcher, 160 ms ease-out | IOSStateTransition / opacity, 160 ms ease-out | Immediate replacement; no spatial motion |
| M04 | Disclosure | Collapsed → content expanded, and reverse | IosDisclosure / AnimatedSize, 240 ms | IOSDisclosure / DisclosureGroup | Flutter bypasses animation; SwiftUI uses nil animation |
| M05 | Progress interpolation | Confirmed value → new value, bounded 0–1 | IosProgress / TweenAnimationBuilder, 240 ms | IOSProgress / ProgressView | Duration zero or nil; semantic value reflects target |
| M06 | Modal presentation | Open → action, cancel or outside dismissal | CupertinoActionSheet / showCupertinoModalPopup | confirmationDialog or sheet | Native route behavior; verify OS/framework settings |
| M07 | Navigation | Push, back and interactive dismissal | Existing router / CupertinoPageRoute | NavigationStack | Native/framework-managed; preserve back gesture semantics |
| M08 | Tab switch | Peer destination change, retained state | Existing shell / CupertinoTabScaffold | TabView | No extra custom translation or automatic continuous animation |

M01, M02, M06–M08 are integration patterns using native/framework primitives, not newly implemented animation engines. M03–M05 are implemented custom transitions in both code examples. Only Flutter component behavior has automated interaction tests in the first kit release. Native SwiftUI motion behavior and device-specific settings require additional runtime verification.

For M09–M14 (spring drag, swipe, shared element, scroll response, shape morph and selection feedback), see [Advanced motion and gesture library](ADVANCED-MOTION.md).

## Motion acceptance

- State changes must be observable without the animation. Use explicit input, not animation completion, to commit consequential business actions.
- Rapid consecutive changes converge to the latest state; do not leave stale callbacks or enable outgoing controls. Flutter's outgoing crossfade children ignore pointer input and are excluded from semantics.
- Reduce Motion disables custom spatial/size movement and custom crossfade; avoid replacing it with an equally distracting effect.
- Use the system accessibility setting, not a guess from device type. Do not force animation when disabled.
- When reduced motion changes mid-transition, ensure the final state is correct. Repeated gestures, interruption, lifecycle and real scroll behavior require target-app tests.
- Use no indefinite decorative animation by default. Measure expensive effects on physical devices.
- Record intended purpose, trigger, end state, interruption behavior, duration/curve source, accessibility alternative and test evidence.

## Sources

- Apple HIG Motion: https://developer.apple.com/design/human-interface-guidelines/motion
- Apple HIG Materials: https://developer.apple.com/design/human-interface-guidelines/materials
- SwiftUI Animations: https://developer.apple.com/documentation/swiftui/animations
- SwiftUI accessible appearance: https://developer.apple.com/documentation/swiftui/accessible-appearance
- Flutter Cupertino catalog: https://docs.flutter.dev/ui/widgets/cupertino
- Flutter animation and motion: https://docs.flutter.dev/ui/animations

Static source screenshots do not establish original motion timing or gesture behavior. Treat references as visual evidence and the above code as original, inspectable implementation.
