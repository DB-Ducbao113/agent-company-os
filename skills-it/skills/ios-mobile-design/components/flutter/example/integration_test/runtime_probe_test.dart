import 'dart:convert';
import 'dart:io';
import 'package:flutter/cupertino.dart';
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:integration_test/integration_test.dart';
import 'package:ios_design_kit/dual_platform_shell.dart';
import 'package:ios_design_kit/dual_platform_tokens.dart';
import 'package:ios_design_kit/frame_probe.dart';

void main() {
  final binding = IntegrationTestWidgetsFlutterBinding.ensureInitialized();
  testWidgets('real renderer navigation and repeated frame capture',
      (tester) async {
    final platform = Platform.isIOS ? KitPlatform.ios : KitPlatform.android;
    final state = SharedActivityState();
    final probe = FrameProbe();
    addTearDown(state.dispose);
    addTearDown(probe.dispose);
    await tester.pumpWidget(DualPlatformDemo(
        platform: platform, state: state, brightness: Brightness.light));
    await tester.pumpAndSettle();
    expect(find.byKey(ValueKey('${platform.name}-shell')), findsOneWidget);
    expect(
        find.byKey(ValueKey(
            platform == KitPlatform.ios ? 'android-shell' : 'ios-shell')),
        findsNothing);
    await tester.tap(find.text('Start workout'));
    await tester.pumpAndSettle();
    expect(state.recording, true);
    expect(state.starts, 1);
    final nav = platform == KitPlatform.ios
        ? find.byType(CupertinoTabBar)
        : find.byType(NavigationBar);
    Finder tab(String text) =>
        find.descendant(of: nav, matching: find.text(text));
    for (final label in ['History', 'Profile', 'Home']) {
      await tester.tap(tab(label));
      await tester.pumpAndSettle();
    }
    expect(find.text('Pause workout'), findsOneWidget);
    expect(state.starts, 1);
    await tester.tap(find.text('Pause workout'));
    await tester.pumpAndSettle();
    expect(state.recording, false);
    // Warm-up and three repeated UI workloads, including actual frame callbacks.
    // The test clock/pump sequence is not an actual display missed-vsync measurement.
    for (var i = 0; i < 12; i++) {
      await tester.tap(tab(i.isEven ? 'History' : 'Home'));
      await tester.pumpAndSettle();
    }
    final runs = <Map<String, dynamic>>[];
    for (var r = 0; r < 3; r++) {
      probe.start();
      final watch = Stopwatch()..start();
      for (var i = 0; i < 360; i++) {
        if (i % 12 == 0) {
          await tester.tap(tab((i ~/ 12).isEven ? 'History' : 'Home'));
        }
        await tester.pump(const Duration(milliseconds: 16));
        await Future<void>.delayed(const Duration(milliseconds: 16));
      }
      await tester.pumpAndSettle();
      await Future<void>.delayed(const Duration(seconds: 2));
      watch.stop();
      final frames = probe.stop();
      expect(frames, isNotEmpty);
      runs.add({
        'id': r,
        'duration_ms': watch.elapsedMilliseconds,
        'frames': frames
      });
    }
    expect(state.starts, 1);
    expect(tester.takeException(), isNull);
    final receipt = {
      'platform': platform.name,
      'os': Platform.operatingSystemVersion,
      'evidence_kind': 'runtime_diagnostic',
      'scenario': 'standalone tab navigation',
      'build_mode': const bool.fromEnvironment('dart.vm.product')
          ? 'release'
          : const bool.fromEnvironment('dart.vm.profile')
              ? 'profile'
              : 'debug',
      'runs': runs,
      'state': {'starts': state.starts, 'recording': state.recording}
    };
    binding.reportData = {'mobile_kit': receipt};
    final dir = Directory.systemTemp;
    final file = File('${dir.path}/mobile-kit-runtime.json');
    await file.writeAsString(jsonEncode(receipt), flush: true);
    // Aggregate output is easy to capture; raw frames are in the test report/file.
    debugPrint('MOBILE_KIT_RECEIPT ${jsonEncode({
          'platform': platform.name,
          'mode': receipt['build_mode'],
          'counts': runs.map((r) => (r['frames'] as List).length).toList(),
          'elapsed_ms': runs.map((r) => r['duration_ms']).toList(),
          'file': file.path,
          'starts': state.starts
        })}');
  });
}
