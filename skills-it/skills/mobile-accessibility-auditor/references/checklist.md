# Mobile accessibility audit checklist

## Test matrix

Record app build/framework, Android/iOS version, device or emulator/simulator, assistive technology/version where available, locale, text/display scale, orientation, and supported input methods. Select critical tasks and relevant normal, loading, empty, error, permission, and modal states.

## Manual interaction

- Android: traverse the task with TalkBack, listen to labels/roles/states, activate controls, inspect grouping/order, and verify focus behavior through navigation and updates.
- iOS: traverse the same supported tasks with VoiceOver and inspect meaningful elements, actions, announcements, and focus movement. VoiceOver testing requires a supported physical device; simulator inspection/audits do not replace it. Use platform tools to support, not replace, that interaction.
- Across frameworks, verify what reaches the native accessibility layer. A framework widget test or correct-looking screenshot does not prove the device screen reader receives the intended semantics.
- Increase supported text sizes and check content access, clipping, reflow, readable errors, and control labels. Review contrast and non-color cues, touch-target usability, gesture alternatives, reduced motion, and external keyboard/switch use where supported and in scope.

## Findings and recheck

For each issue record affected task/users, environment/settings, steps, expected/actual result, evidence, severity, owning component, and retest method. Use the project's declared standards and platform guidance instead of inventing a universal threshold. Automated checks cover only their documented rules. Keep manual gaps explicit and involve users of assistive technology when such testing is part of the authorized plan.

## Official documentation

- [Android accessibility testing](https://developer.android.com/guide/topics/ui/accessibility/testing)
- [Apple accessibility testing](https://developer.apple.com/documentation/accessibility/performing-accessibility-testing-for-your-app)

Confirm platform/tool versions and the applicable target requirements before claiming coverage or conformance.
