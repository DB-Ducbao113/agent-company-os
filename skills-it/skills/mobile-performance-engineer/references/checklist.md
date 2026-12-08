# Mobile performance measurement checklist

## Plan and reproducibility

- Record the exact app/source version, build mode, compiler/toolchain, device/OS, refresh rate, and measured journey. Compare builds with equivalent configuration.
- Define cold, warm, resumed, and cached states explicitly. Reset only authorized test data. Record network shaping and fixture/backend behavior.
- Use repeated measurements and report the distribution and sample count appropriate to the agreed budget. Keep traces that explain outliers rather than removing failures silently.

## Platform and framework selection

- Flutter: use its supported profile tooling; debug mode and emulator/simulator timings do not represent final release performance. Retain physical-device evidence for relevant users and device tiers.
- Android: select existing tracing, macrobenchmark, microbenchmark, or monitoring infrastructure according to the question. Distinguish app startup, rendering, memory, ANR, and battery concerns.
- iOS: use available Xcode profiling and app metrics for the selected build/device. State whether a measurement came from simulation, local hardware, or collected field evidence.
- Other frameworks: inspect their installed version and actual native/tooling integration. Do not translate a Flutter-only command into an unsupported native or React Native claim.

## Evidence and interpretation

Check CPU work, frame pacing, retained memory after repeated journeys, foreground/background transitions, and resources left active after navigation. Assess battery and thermal behavior over a stated duration on suitable hardware; a short simulator run cannot establish either. Correlate UI, native, storage, and network traces before assigning ownership.

The handoff includes matched before/after evidence, variance, limitations, and a proposed regression check. Functional and accessibility acceptance remain separate.

## Official documentation

- [Flutter performance profiling](https://docs.flutter.dev/perf/ui-performance)
- [Android app performance guide](https://developer.android.com/topic/performance/overview)
- [Improving app performance with Xcode](https://developer.apple.com/documentation/xcode/improving-your-app-s-performance)

Check documentation against the project's installed versions before choosing commands or instrumentation.
