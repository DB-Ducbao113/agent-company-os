# Reusable iPhone component library

The library is original reference implementation, not extracted source code or a copy of the App Store applications. Use it when a component is missing from the target project's existing design system. The target's brand, tokens, router, business state, localization and acceptance criteria remain authoritative.

## Implementations

| Component or pattern | Flutter | SwiftUI |
|---|---|---|
| Primary and secondary action, disabled/busy | IosAction | IOSAction for prominent action; native Button for secondary |
| Grouped section | IosSection | Native VStack/List/Section with semantic header |
| List row and drill-down | IosRow | IOSRow |
| Metric, value and unit | IosMetric | IOSMetric |
| Segmented selection | IosSegments | Picker with segmented style |
| Search input | IosSearch | searchable or native TextField |
| Toggle | IosToggleRow | Toggle |
| Loading, empty, error, success, offline | IosStatePanel | IOSStatePanel |
| Progress | IosProgress | IOSProgress |
| Disclosure | IosDisclosure | IOSDisclosure |
| Content transition | IosStateTransition | IOSStateTransition |
| Control material | IosControlSurface | IOSControlSurface |
| Action sheet / confirmation | showIosActionSheet | confirmationDialog |
| Navigation and tab shell | CupertinoPageScaffold / existing router, CupertinoTabScaffold if appropriate | NavigationStack / TabView |

Native framework components are used for familiar behaviors instead of custom reproductions. Only the custom components are packaged as source. The demos exercise a subset of the native components and are not a complete production app.

## Design tokens

Example logical-point values: outer inset 16, gap 12, card radius 16, touch target goal 44. These are kit defaults, not universal Apple measurements. Use the product's semantic color roles, system font styles, dynamic text scaling, dark/light colors and directional layout. All text passed to production components must come from the project's localization system. Format actual numbers and units with the correct locale; the examples deliberately contain sample strings.

SwiftUI's control surface uses native glassEffect on iOS 26 and later, regularMaterial on earlier supported systems, and an opaque surface for Reduce Transparency or increased contrast. Flutter uses a conservative translucent color surface, not optical refraction or native Liquid Glass. It defaults to opaque; only opt in when the app has real platform accessibility state and verified contrast. Cupertino widgets require the cupertino_icons dependency; never assume a font asset is bundled just because an icon constant compiles.

## Integration

1. Read the approved Gate 3 screen spec, existing component inventory and the reference IDs; select only relevant components.
2. Check the supported SDKs and package constraints. Flutter source is under components/flutter; add a path dependency for local prototyping or integrate selected source using existing conventions. SwiftUI source is components/swiftui/IOSDesignKit.swift; add it to the app target, excluding Demo.swift. The deployment target used for compilation is iOS 16.0; runtime visual evidence is from iOS 26.5.
3. Keep state outside presentational components when it affects product behavior. The demo state is sample-only. Never substitute demo data or actions for production behavior.
4. Compare on target device widths, real text scaling, light/dark and reduced-motion/transparency settings. Verify state restoration, focus, VoiceOver, contrast, rendering cost and actual hit targets. Do not claim these were all proven by the kit smoke tests.
5. Preserve the design demo approval checkpoint. This general reference kit is not approval of a project-specific screen.

## Demo and tests

Flutter: from components/flutter run flutter pub get, flutter analyze and flutter test. The example/lib/main.dart app demonstrates controls and sample state transitions. To build an iOS host, create a temporary Flutter iOS app outside the skill, use its generated platform scaffolding and point its pubspec at the library; copy only the example entry point. Do not overwrite the target project's files.

SwiftUI: compile IOSDesignKit.swift and Demo.swift together with the iPhoneSimulator SDK; Demo.swift supplies an @main app for isolated demonstration. Do not add Demo.swift to an existing app with another entry point.

Use the evidence table in the current local validation report; compile success is not proof of real-device behavior or platform equivalence.
