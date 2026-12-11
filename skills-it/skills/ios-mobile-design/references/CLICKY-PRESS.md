# Clicky press feedback (M15)

Buttons need a perceptible press response, not just a change after the action completes. These are proposed kit defaults, not measured Apple constants.

- Flutter ClickyPress: 0.96 normal iOS, 0.97 Android, 0.94 prominent center action, 0.98 list rows. Press feedback snaps on the next rendered frame; release returns to 1.0 in 130 ms with ease-out cubic. Existing Cupertino/Material highlight or ripple stays available. The wrapper changes paint only, with transformHitTests false; the child keeps gesture recognition, semantics, focus and keyboard activation. Cancel or drag beyond touch slop restores the state without firing an extra action.
- Reduce Motion: no custom scale movement. Disabled/busy: no custom press movement. Do not suppress native accessibility affordances.
- Preserve target size (44 pt iOS, 48 dp Android as applicable). Never add a second tap recognizer merely for visual feedback. Do not attach extra haptics to every nested surface; use the existing semantic action owner for one appropriate feedback event. No forced click sound. Physical haptic feel cannot be verified on virtual devices.
- SwiftUI and UIKit: prefer native button press/highlight feedback. If a custom surface already owns its press state, adapt its press and release timing, cancel state and accessibility handling. Do not stack a Flutter transform over a native platform view merely for decoration.
- Test hold, release, cancel, move outside, disabled/busy, reduced motion, unchanged layout and exactly-once activation. A screenshot of the resting state alone is insufficient. Test the actual control on both platform renderers and record whether native input, hardware haptic and performance were verified.

Portable Flutter source: components/flutter/lib/clicky_press.dart, used by IosAction, IosRow and KitAction. The Aetron isolated pilot also adapts the dock, KineticButton, KineticGlassIconButton, AppButton and existing UIKit press animation. This is a scoped implementation; do not claim every product control is covered.
