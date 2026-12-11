# Implementation notes and design review

## iOS design
- Safe areas: extend decorative background as appropriate; keep interactive and meaningful content clear of system bars, cutouts and keyboard. Test scroll content beneath navigation separately from tappable controls.
- Use a coherent spacing rhythm, aligned edges and semantic typography. An example project scale is 4/8/12/16/24/32 points; it is a proposal, not an Apple-mandated grid. Use project tokens first.
- Use semantic labels and system text styles. For ordinary touch targets aim for at least 44 × 44 pt on iOS; a smaller visible glyph may have a larger hit area. Check layout with accessibility text sizes rather than truncating by default.
- Use adaptive foreground/background colors. Validate contrast against actual surfaces: ordinary text 4.5:1, large text 3:1, essential non-text contrast 3:1 where WCAG criteria apply; do not infer contrast from a palette alone.
- Liquid Glass (iOS 26 and later where supported): prioritize system navigation and controls, use system materials and effects through the actual SDK, and preserve content clarity. Do not claim a blur replica is native Liquid Glass. Respect reduced transparency, increased contrast and motion; provide opaque or simpler fallback for earlier systems and unsupported frameworks.
- Motion communicates transition, hierarchy or feedback. Document trigger, start/end state, interruption and reduced-motion variant. Avoid permanent motion without purpose.
- Prefer real system permission dialogs after explaining the feature in context. Handle denied/restricted/offline and returned-from-settings states. Do not automatically begin a consequential operation without the approved product behavior.
- Use source-attributed native symbol guidance and actual available icons; do not copy third-party marks or distribute Apple's font files.

## Framework handoff
| Need | SwiftUI / UIKit candidate (verify SDK) | Flutter candidate (verify project version) |
|---|---|---|
| Peer navigation | TabView / UITabBarController | CupertinoTabScaffold or existing shell |
| Stack navigation | NavigationStack / UINavigationController | CupertinoPageRoute or existing router |
| Grouped lists | List / UITableView | CupertinoListSection / existing list components |
| Search | searchable / UISearchController | CupertinoSearchTextField / existing search |
| Sheet/dialog | sheet, presentationDetents / UISheetPresentationController | showCupertinoModalPopup or existing sheet route; verify detent semantics |
| Dynamic text | Dynamic Type / UIFontMetrics | MediaQuery.textScaler, semantic text styles |
| Insets/keyboard | safe area and keyboard layout guides | SafeArea, MediaQuery.viewInsets; preserve scroll behavior |
| Appearance | semantic colors, environment colorScheme | CupertinoDynamicColor or existing theme tokens |
| Glass | native APIs available in target SDK | project-approved equivalent or native bridge if justified; measure compositing cost |
| Assistive support | accessibility modifiers / UIAccessibility | Semantics, focus, labels, accessible actions |
| Motion | accessibilityReduceMotion | MediaQuery.disableAnimations and project motion policy |

These are candidates, not a mandate to replace the project's navigation, UI kit or architecture. Platform-specific visuals may differ from Android while shared domain/state stays common. Do not assume Flutter exposes every latest iOS API.

For source-level examples, see [component library](COMPONENT-LIBRARY.md) and [motion library](MOTION-LIBRARY.md). Inspect the target project's existing components first, and adapt only the missing behavior. Build and render the actual app: a successful compile or widget test does not verify that an icon font is bundled.

## Visual evidence checklist
Record result, evidence path, device, OS/build, app version and theme for each applicable row.

| Check | Pass condition |
|---|---|
| R01 Reference trace | Three relevant shipped references inspected; decision notes cite actual screenshot/flow IDs |
| R02 Layout | Approved demo and screen anatomy; meaningful hierarchy, aligned layout, no accidental overflow |
| R03 Navigation | Stable destinations, back/dismiss, selection, state restoration per spec |
| R04 Insets | No obscured controls at smallest/typical/largest supported viewport; keyboard shown |
| R05 States | Applicable state matrix complete; errors and offline retain appropriate input |
| R06 Themes | Light/dark and glass fallback legible; contrast evidence for critical controls/text |
| R07 Type | Default and accessibility sizes verified; longer localized strings and RTL as applicable |
| R08 Touch | Measured 44 pt target goal or justified accessible equivalent; adjacent targets distinct |
| R09 Assistive | Real VoiceOver traversal, meaningful labels, focus order and actions verified |
| R10 Motion | Real transitions tested, interruption and reduced-motion variant verified |
| R11 Data | Units, formatting, trend labels, empty and stale data states correct |
| R12 Performance | On-device scroll/animation/profile if scope changes expensive effects |
| R13 Handoff | Token mapping, states, supported OS/framework and asset provenance recorded |

A screenshot is evidence for visible appearance only. Simulator, physical device, static prototype and source inspection must be labeled separately. Use actual device testing for claims about VoiceOver, performance and runtime gestures.
