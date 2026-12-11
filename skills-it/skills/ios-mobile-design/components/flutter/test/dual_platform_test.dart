import 'package:flutter/cupertino.dart';
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:ios_design_kit/dual_platform_shell.dart';
import 'package:ios_design_kit/dual_platform_tokens.dart';
import 'package:ios_design_kit/frame_probe.dart';

void main() {
  testWidgets(
      'system brightness changes update shell without losing shared state',
      (tester) async {
    final state = SharedActivityState();
    addTearDown(state.dispose);
    final dispatcher = tester.binding.platformDispatcher;
    addTearDown(dispatcher.clearPlatformBrightnessTestValue);
    dispatcher.platformBrightnessTestValue = Brightness.light;
    for (final platform in KitPlatform.values) {
      dispatcher.platformBrightnessTestValue = Brightness.light;
      await tester
          .pumpWidget(DualPlatformDemo(platform: platform, state: state));
      await tester.pumpAndSettle();
      final shell = platform == KitPlatform.ios
          ? find.byType(CupertinoApp)
          : find.byType(MaterialApp);
      Brightness? brightness() => platform == KitPlatform.ios
          ? tester.widget<CupertinoApp>(shell).theme?.brightness
          : tester.widget<MaterialApp>(shell).theme?.brightness;
      expect(brightness(), Brightness.light);
      state.start();
      await tester.pumpAndSettle();
      dispatcher.platformBrightnessTestValue = Brightness.dark;
      await tester.pumpAndSettle();
      expect(brightness(), Brightness.dark);
      expect(find.text('Pause workout'), findsOneWidget);
      state.pause();
    }
  });
  testWidgets('action variants and empty metric are distinct in both themes',
      (tester) async {
    int calls = 0;
    for (final p in KitPlatform.values) {
      for (final b in Brightness.values) {
        final tokens = KitTokens.resolve(p, b);
        Widget surface(Widget child) => p == KitPlatform.ios
            ? CupertinoApp(
                theme: CupertinoThemeData(brightness: b),
                home: CupertinoPageScaffold(child: Center(child: child)))
            : MaterialApp(
                theme: ThemeData(brightness: b, useMaterial3: true),
                home: Scaffold(body: Center(child: child)));
        for (final busy in [true, false]) {
          await tester.pumpWidget(surface(KitAction(
              platform: p,
              tokens: tokens,
              label: 'Continue',
              busy: busy,
              onPressed: busy ? () => calls++ : null)));
          final label = busy ? 'Saving…' : 'Continue';
          expect(find.text(label), findsOneWidget);
          await tester.tap(find.text(label), warnIfMissed: false);
          await tester.pumpAndSettle();
          expect(calls, 0);
        }
        await tester.pumpWidget(
            surface(KitMetric(tokens: tokens, label: 'Distance', value: null)));
        expect(find.text('—'), findsOneWidget);
        expect(find.text('24.8 km'), findsNothing);
        expect(tester.takeException(), isNull);
      }
    }
  });

  testWidgets('frame probe enforces one registered collection lifecycle',
      (tester) async {
    final probe = FrameProbe();
    addTearDown(probe.dispose);
    expect(probe.stop, throwsStateError);
    probe.start();
    expect(probe.running, true);
    expect(probe.start, throwsStateError);
    final frames = probe.stop();
    expect(probe.running, false);
    expect(frames, isA<List<Map<String, int>>>());
    probe.start();
    probe.dispose();
    expect(probe.running, false);
    expect(probe.stop, throwsStateError);
  });
  testWidgets('only selected platform builder is invoked', (tester) async {
    var iosBuilds = 0, androidBuilds = 0;
    Widget root(KitPlatform platform) => Directionality(
          textDirection: TextDirection.ltr,
          child: PlatformShell(
            platform: platform,
            iosBuilder: (_) {
              iosBuilds++;
              return const Text('iOS');
            },
            androidBuilder: (_) {
              androidBuilds++;
              return const Text('Android');
            },
          ),
        );
    await tester.pumpWidget(root(KitPlatform.ios));
    expect(iosBuilds, 1);
    expect(androidBuilds, 0);
    expect(find.text('Android'), findsNothing);
    await tester.pumpWidget(root(KitPlatform.android));
    expect(androidBuilds, 1);
    expect(find.text('iOS'), findsNothing);
  });

  testWidgets('shared state survives tab and platform changes', (tester) async {
    final state = SharedActivityState();
    addTearDown(state.dispose);
    await tester
        .pumpWidget(DualPlatformDemo(platform: KitPlatform.ios, state: state));
    expect(find.byKey(const ValueKey('ios-shell')), findsOneWidget);
    expect(find.byKey(const ValueKey('android-shell')), findsNothing);
    await tester.tap(find.text('Start workout'));
    await tester.pumpAndSettle();
    expect(state.recording, true);
    expect(state.starts, 1);
    await tester.tap(find.descendant(
        of: find.byType(CupertinoTabBar), matching: find.text('History')));
    await tester.pumpAndSettle();
    await tester.tap(find.descendant(
        of: find.byType(CupertinoTabBar), matching: find.text('Home')));
    await tester.pumpAndSettle();
    expect(find.text('Pause workout'), findsOneWidget);
    await tester.pumpWidget(
        DualPlatformDemo(platform: KitPlatform.android, state: state));
    await tester.pumpAndSettle();
    expect(find.byKey(const ValueKey('ios-shell')), findsNothing);
    expect(find.byKey(const ValueKey('android-shell')), findsOneWidget);
    expect(find.text('Pause workout'), findsOneWidget);
    expect(find.text('24.8 km'), findsOneWidget);
    await tester.tap(find.text('Pause workout'));
    await tester.pumpAndSettle();
    expect(state.recording, false);
    expect(state.starts, 1);
    state.start();
    state.start();
    expect(state.starts, 2);
  });

  testWidgets('both platforms render light and dark at narrow widths',
      (tester) async {
    final state = SharedActivityState();
    addTearDown(state.dispose);
    tester.view.devicePixelRatio = 1;
    tester.view.physicalSize = const Size(320, 800);
    addTearDown(tester.view.resetPhysicalSize);
    addTearDown(tester.view.resetDevicePixelRatio);
    for (final p in KitPlatform.values) {
      for (final b in Brightness.values) {
        await tester.pumpWidget(
            DualPlatformDemo(platform: p, state: state, brightness: b));
        await tester.pumpAndSettle();
        expect(tester.takeException(), isNull);
        expect(find.text('24.8 km'), findsOneWidget);
        final button = p == KitPlatform.ios
            ? find.byType(CupertinoButton)
            : find.byType(FilledButton);
        final size = tester.getSize(button.first);
        expect(
            size.height, greaterThanOrEqualTo(KitTokens.resolve(p, b).touch));
      }
    }
  });
}
