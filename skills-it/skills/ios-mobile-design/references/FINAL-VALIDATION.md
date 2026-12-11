# Final validation: code-first mobile design

Figma is optional and is not an acceptance dependency. The source of truth is
the portable token manifest, reference library, component source, runnable
examples and recorded test evidence. Do not stop a code-first workflow because
a design-tool integration is unavailable.

## Visual regression

From components/flutter, resolve dependencies and run flutter analyze and
flutter test. The visual_regression_test.dart suite compares eight committed
goldens (iOS/Android, light/dark, 320/430 logical-pixel widths). Do not update
goldens to suppress an unexplained failure. Review intentional changes before
regenerating with --update-goldens. Widget goldens are deterministic test
fixtures, not screenshots of a physical device. Inspect runtime screenshots
separately. The Python visual_regression.py comparator checks dimensions,
pixel differences and configurable tolerances; its negative controls prove
that changed pixels and mismatched dimensions are detected.

## Runtime diagnostics

Use an isolated Flutter host with a path dependency on the kit. Copy the
example entry point, integration_test/runtime_probe_test.dart and
test_driver/runtime_driver.dart into that host and include integration_test
and flutter_test SDK dependencies. Run:

    flutter drive --profile -d DEVICE --driver=test_driver/runtime_driver.dart --target=integration_test/runtime_probe_test.dart

Use profile on physical devices and debug only when the emulator or simulator
requires it. Preserve the receipt written by the driver or recover the
application's tmp/mobile-kit-runtime.json from the standalone demo sandbox.
Do not modify a production app or its data to collect this receipt.
Summarize three repeated runs with at least 300 actual frame callbacks per
run:

    python3 scripts/summarize_runtime.py receipt.json --nominal-hz 120 --output summary.json

Set the nominal refresh budget explicitly. A nominal budget does not establish
the measured refresh rate. The over-budget rate counts frames where either
build or raster exceeds that budget; it is not actual dropped-frame rate,
end-to-end latency or FPS. Retain total-span statistics separately.
The summary deliberately reports performance acceptance as NOT_VERIFIED.
Use the paired performance contract for release comparisons on the same
physical device with matched workloads, build modes and conditions.

## Product integration

Use a clean isolated checkout at a recorded commit. Run existing targeted
tests before changes. Integrate one bounded component using existing tokens,
providers and navigation contracts; do not create a second engine, provider
graph or database. Add a test that fails before the implementation and passes
after it, then rerun all impacted existing tests. Exercise both platforms,
minimum widths, themes, accessibility scaling and touch targets. Preserve
the original branch and record a patch and exact evidence. Do not interpret a
component pilot as a production release or a full app migration.

## December 9, 2026 verification record

- Kit: 46 Flutter tests and 27 Python tests passed, including eight golden
  comparisons and negative controls. Flutter analyzer passed.
- Standalone runtime: three repeats each on iPhone 16 Pro simulator (debug,
  1265 samples), Android API 35 arm64 emulator (debug, 1264 samples), and
  physical iPhone 15 Pro Max (profile, 1174 samples). All receipts show one
  start and recording false at completion. The physical receipt was retrieved
  directly from the demo sandbox after wireless VM service discovery failed.
- Physical iPhone profile: build p95 2.303 ms, raster p95 0.854 ms;
  zero build/raster budget exceedances at nominal 120 Hz. Total span max
  20.725 ms. Android emulator debug: 12.025% exceeded nominal 60 Hz stage
  budget. These are diagnostics for the standalone navigation scenario.
- Aetron pilot: isolated source at 14a639a5; 22 baseline tests passed.
  The Android dock probe initially failed against the original implementation.
  The candidate retains the five original slots and shared controller,
  renders an opaque Material dock on Android, and retains iOS glass behavior.
  Candidate targeted tests passed (25), including the real MainShell retention
  contract on both platforms and 12 Android dock configurations. Original
  project branches and workout data were not modified.

Full Aetron migration, physical Android measurements, production paired
benchmarks, actual jank/FPS, resource and battery measurements, and
live sensor parity remain NOT_VERIFIED. No release or deployment is authorized
by this record. External evidence, raw receipts and the isolated pilot patch
are retained in the validation directories, not embedded in the skill archive.
