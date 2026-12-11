import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:ios_design_kit/clicky_press.dart';
import 'package:ios_design_kit/dual_platform_shell.dart';
import 'package:ios_design_kit/dual_platform_tokens.dart';

void main() {
  for (final p in KitPlatform.values) {
    testWidgets('${p.name}: press, cancel, release, reduced motion and busy',
        (tester) async {
      var calls = 0;
      Future<void> render({bool busy = false, bool reduced = false}) async {
        await tester.pumpWidget(MaterialApp(
            home: Builder(
                builder: (context) => MediaQuery(
                    data: MediaQuery.of(context)
                        .copyWith(disableAnimations: reduced),
                    child: Scaffold(
                        body: Center(
                            child: KitAction(
                                platform: p,
                                tokens: KitTokens.resolve(p, Brightness.light),
                                label: 'Action',
                                busy: busy,
                                onPressed: () => calls++)))))));
        await tester.pumpAndSettle();
      }

      final press = find.byType(ClickyPress);
      double scale() => tester
          .widget<Transform>(find
              .descendant(
                  of: press,
                  matching: find.byWidgetPredicate(
                      (w) => w is Transform && !w.transformHitTests))
              .first)
          .transform
          .entry(0, 0);
      await render();
      final original = tester.getSize(press);
      var g = await tester.startGesture(tester.getCenter(press));
      await tester.pump();
      expect(scale(), closeTo(p == KitPlatform.ios ? .96 : .97, .001));
      expect(tester.getSize(press), original);
      expect(calls, 0);
      await g.cancel();
      await tester.pumpAndSettle();
      expect(scale(), 1);
      expect(calls, 0);
      g = await tester.startGesture(tester.getCenter(press));
      await tester.pump();
      await g.up();
      await tester.pumpAndSettle();
      expect(calls, 1);
      expect(scale(), 1);
      g = await tester.startGesture(tester.getCenter(press));
      await tester.pump();
      await g.moveBy(const Offset(0, 100));
      await tester.pumpAndSettle();
      expect(scale(), 1);
      await g.cancel();
      await render(reduced: true);
      g = await tester.startGesture(tester.getCenter(press));
      await tester.pump();
      expect(scale(), 1);
      await g.up();
      await tester.pumpAndSettle();
      expect(calls, 2);
      await render(busy: true);
      g = await tester.startGesture(tester.getCenter(press));
      await tester.pump();
      expect(scale(), 1);
      await g.up();
      await tester.pumpAndSettle();
      expect(calls, 2);
    });
  }
}
