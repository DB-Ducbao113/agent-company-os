import 'package:flutter/cupertino.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:ios_design_kit/dual_platform_shell.dart';
import 'package:ios_design_kit/dual_platform_tokens.dart';

void main() {
  for (final platform in KitPlatform.values) {
    for (final brightness in Brightness.values) {
      for (final width in [320.0, 430.0]) {
        final name = '${platform.name}-${brightness.name}-${width.toInt()}';
        testWidgets('golden $name', (tester) async {
          tester.view.physicalSize = Size(width, 800);
          tester.view.devicePixelRatio = 1;
          addTearDown(tester.view.resetPhysicalSize);
          addTearDown(tester.view.resetDevicePixelRatio);
          final state = SharedActivityState();
          addTearDown(state.dispose);
          await tester.pumpWidget(RepaintBoundary(
            key: const ValueKey('golden-root'),
            child: DualPlatformDemo(
                platform: platform, state: state, brightness: brightness),
          ));
          await tester.pumpAndSettle();
          expect(tester.takeException(), isNull);
          await expectLater(find.byKey(const ValueKey('golden-root')),
              matchesGoldenFile('goldens/$name.png'));
          await tester.tap(find.text('Start workout'));
          await tester.pumpAndSettle();
          expect(state.starts, 1);
          expect(find.text('Pause workout'), findsOneWidget);
        });
      }
    }
  }
}
