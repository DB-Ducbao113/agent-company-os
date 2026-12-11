# Performance contract for a dual-platform UI

This is the proposed benchmark protocol for the next device performance phase. It is not a benchmark result or a promise of performance parity. Keep the baseline and candidate on the same physical device, OS, refresh-rate setting, renderer, profile/release mode, deterministic input, duration, scenario, thermal condition, network and screen brightness. Record both commit hashes. Perform at least three runs per build with at least 300 collected frames per run for animated scenarios; separately report idle and long recording cases. Warm-up and flush delayed timings before stopping capture; do not mix warm-up frames into steady-state results.

| Refresh rate | Per-stage frame budget |
|---|---:|
| 60 Hz | 16.67 ms |
| 90 Hz | 11.11 ms |
| 120 Hz | 8.33 ms |

The pipeline can overlap UI build and raster; do not add their durations as a universal deadline test. The comparator checks p95 UI and raster individually and counts frames with either stage exceeding the nominal budget. That is an over-budget proxy, not a measured display missed-vsync/jank rate or actual FPS. Obtain actual frame presentation/jank evidence from device traces. TotalSpan is reported as latency, not treated as a frame throughput gate. Use active refresh-rate evidence for adaptive-refresh devices; do not label a nominal 120 Hz panel as running at 120 Hz in all scenarios.

## Proposed acceptance targets

- Candidate frame over-budget proxy below 1% per measured run; p95 UI and raster within active frame budget. Actual jank below 1% requires separate trace evidence. Aim for stable refresh-appropriate FPS; do not invent 90/120 FPS from hardware specification.
- Same device/conditions median candidate peak RAM <= baseline +10%; cold start <= baseline +5%; measured energy <= baseline +10%. These tolerances are proposed by the kit and require target-project acceptance. Use comparable memory units (RSS/PSS or footprint), startup endpoint and energy measurement methods. Compare resource use for each scenario separately, with trace evidence for memory leaks.
- No additional sensor samples lost on deterministic replay and unchanged canonical workout metric digest under the project's explicit numeric rounding/tolerance policy. Count parity alone cannot prove sequence integrity; independently check timestamps, duplicate samples, ordering, persisted raw input and downstream algorithm results. For sensorless scenarios mark sensor-specific checks inapplicable in the project evidence; the current strict comparator expects a sensor replay case with all metrics.
- Inspect release binary size and loaded asset inventory separately; do not treat tree shaking as proof of smaller packages.

## Scenarios

Run startup, tab navigation, scroll-heavy History and Analytics, recording setup and active workout metric updates, map pan/zoom plus route append, pause/resume/finish, offline save and restore, background/foreground, and modal presentation. Use replay for deterministic parity and a separate long real-device field run for GNSS/steps, energy, thermal state and screen behavior. Exercise Reduce Motion/Transparency, light/dark and OS versions where relevant. Keep feature inputs equal. Do not compare iOS to Android and call the difference a regression; compare baseline and candidate within each device and platform first.

## Tools

`components/flutter/lib/frame_probe.dart` collects raw FrameTiming data only when explicitly started. It unregisters its callback on stop/dispose. It does not collect RAM, energy, startup, hardware refresh rate or sensor metrics. Those require the device harness and logs. Use Flutter DevTools Performance view, platform tools such as Instruments or Android Perfetto and repeatable device test scripts.

`scripts/performance_contract.py input.json --output report.json` validates matched metadata, repeated raw frame measurements, proposed baseline deltas, and parity evidence. Exit 0 means the submitted measurements satisfy the stated rules; 1 means FAIL and 2 means NOT_VERIFIED. Device metadata is attestation, not independent proof. The tool will never certify data marked synthetic/simulator as physical-device evidence.

Input shape: root `evidence_kind` ("physical_device" only for authentic device captures), `baseline` and `candidate`, each with `metadata` and `runs`. Metadata fields: device, os, refresh_hz, mode, scenario, duration_s, input_sha256 (64 hex), renderer, thermal_state, network_profile, brightness_percent, commit, physical_device (boolean). Each run contains id, frames (array of build_us, raster_us, total_span_us), peak_ram_mb, cold_start_ms, energy_mwh, sensor_expected, sensor_received, workout_digest (canonical 64 hex), memory_leak_checked and memory_leak_absent. Missing required metrics never imply a PASS. See test_performance_contract.py for synthetic negative-control fixtures, never submit them as device evidence.

## Aetron read-only checkpoint

The user identified historical commit 14a639a5. At that commit, source inspection confirms:
- aetron_bottom_bar.dart:387 uses sigma 24.
- kinetic_glass_modal.dart:130–131 and 234–235 uses sigma 24.
- kinetic_glass_icon_button.dart:253–254 and kinetic_live_top_bar.dart:159–160, 260–261 uses sigma 16.
- kinetic_card.dart:120–121 uses a variable blur sigma.
- native_liquid_glass.dart:114 uses UiKitView; aetron_skeleton.dart:49 uses ShaderMask.
- record_screen.dart:698 watches the whole workoutSessionProvider.
- integration_test/route_rendering_v2_device_test.dart collects FrameTiming for a synthetic offline map workload (1359 points, 36 zoom operations and periodic append); its existing output is aggregate p50/p95/max, not the raw repeated physical-device benchmark schema. Extend the harness only as part of separately approved target work.

These are code-level candidates for measurement, not confirmed bottlenecks. The inspected local Aetron checkout was research/final-refinement at b30d0fa2 with outstanding changes. No target file was modified, and no real device performance measurements were taken in this phase.

References: https://docs.flutter.dev/perf/best-practices ; https://docs.flutter.dev/perf/ui-performance ; https://docs.flutter.dev/tools/devtools/performance ; https://docs.flutter.dev/ui/adaptive-responsive/platform-adaptations ; https://developer.apple.com/design/human-interface-guidelines/materials .
