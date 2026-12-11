# Dual-platform mobile presentation architecture

Use this reference when a project explicitly selects separate iOS and Android presentation. It extends the iOS specialist without creating a competing gate or changing existing app architecture without approval. The platform shells are an option, not a default mandate for every Flutter application.

## Runtime ownership

At the composition root, select exactly one platform shell using the intended target platform. Instantiate shared application dependencies once outside the selected branch. An OS can require different sensor adapters, but domain rules, session ownership, repositories and persistence remain shared. Do not use platform identity as a substitute for checking OS version, device capability, permissions, screen size or accessibility settings.

```text
Shared composition root / ProviderScope (one per app)
  shared controllers, repositories, sensor adapters
  selected platform:
    iOS shell OR Android shell (one active UI tree/router)
      platform tokens and widgets
      shared feature models and state
  unified workout engine / algorithm
  shared database, outbox and backend
```

Keep a single Riverpod ProviderScope and existing workout session provider above both shell factories. Use selectors or narrower consumer widgets for frequently changing metrics. Build only the selected branch; do not prebuild two entire widget trees, keep the other shell offstage, start a second engine, subscribe twice to sensors, or create separate persistence/sync pipelines. Preserve route intent and lifecycle handling when switching a screen implementation. Shared feature content can be rendered by both shells, while platform-specific navigation and controls adapt to user expectations.

For Aetron, the production workout provider, AEKF/GNSS/steps/environment classification, sensor lifecycle, local database and Supabase contract must remain the existing authoritative implementations. This skill does not supply or modify those implementations. The Flutter demo uses a small ChangeNotifier only to illustrate dependency ownership; it is not a recommendation to migrate Riverpod. No real workout is recorded.

## Presentation boundaries

| Layer | iOS | Android |
|---|---|---|
| Root shell | Cupertino navigation and tab control, approved route architecture | Material navigation/app bar, approved route architecture |
| Design system | HIG-aligned geometry, native typography, restrained Liquid Glass where supported | Material 3 and Expressive principles where the installed SDK supports them; opaque tonal surfaces by default |
| Feature screens | Platform-specific layout only where it adds value | Shared content and domain contracts where possible |
| Data and domain | One provider graph, session engine and persistence contract | Same contract |
| Accessibility | 44 logical-point touch target goal, Dynamic Type, Reduce Motion/Transparency | 48 dp target goal, scalable text, reduced animation and system contrast |

Do not claim every Expressive component is available in Flutter. The demo uses currently installed Material 3 controls, not a full Material 3 Expressive port. Native Liquid Glass is not part of the dual-platform demo; the earlier SwiftUI implementation remains a separate example.

## Build and performance invariants

A single active shell avoids allocating an entire inactive UI tree; it does not prove equal FPS, memory, startup or battery. Both reachable branches, shared assets, plugins and fonts can still contribute to binary size or initialization. AOT/tree shaking removes unreachable code where the compiler can establish it; runtime OS branches do not guarantee removal of the other platform's entire implementation. Verify APK/IPA sizes using release builds, and keep asset and dependency policy explicit.

Avoid excessive BackdropFilter/blur, overlapping translucent layers, ShaderMask, avoidable offscreen rendering and platform-view compositing on hot paths. Measure instead of assuming native glass is cheaper. Keep map rendering, graph updates and high-frequency metric changes localized; avoid repeated subscriptions or rebuilding navigation during each sensor event. Profile on physical devices with the same workload and build mode; see PERFORMANCE-CONTRACT.md.

## Portable code

- `components/flutter/lib/dual_platform_tokens.dart`: generated immutable reference tokens.
- `components/flutter/lib/dual_platform_shell.dart`: PlatformShell lazy selection, KitAction, KitMetric, separate Cupertino/Material presentation shells and shared sample state.
- `components/flutter/example/lib/dual_platform.dart`: select supported target once at entry; use system brightness unless explicitly supplied.
- `components/flutter/test/dual_platform_test.dart`: selected-only builder, shared sample state persistence, narrow-width theme and variant tests.

Never substitute the demo's three tab labels for an approved product navigation. In Aetron retain the existing approved tab model and record control; the demo is only a generic reference. Production acceptance requires sensor parity and actual lifecycle/navigation/integration tests.
