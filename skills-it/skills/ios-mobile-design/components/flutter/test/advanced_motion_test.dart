import 'package:flutter/cupertino.dart';
import 'package:flutter/services.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:ios_design_kit/advanced_motion.dart';

Widget host(Widget child,
        {bool reduced = false, TextDirection direction = TextDirection.ltr}) =>
    CupertinoApp(
        home: Builder(
            builder: (c) => MediaQuery(
                data: MediaQuery.of(c).copyWith(disableAnimations: reduced),
                child: Directionality(
                    textDirection: direction,
                    child: CupertinoPageScaffold(
                        child: SafeArea(
                            child: Padding(
                                padding: const EdgeInsets.all(16),
                                child: child)))))));

void main() {
  test('snap threshold and velocity direction', () {
    expect(AdvancedMotion.snap(.4, 0), 0);
    expect(AdvancedMotion.snap(.5, 0), 1);
    expect(AdvancedMotion.snap(.2, 1), 1);
    expect(AdvancedMotion.snap(.8, -1), 0);
  });
  testWidgets('spring drag commits once on release, then settles', (t) async {
    bool selected = false;
    int changes = 0, feedback = 0;
    await t.pumpWidget(host(StatefulBuilder(
        builder: (c, set) => IosSpringToggle(
            selected: selected,
            onChanged: (v) => set(() {
                  selected = v;
                  changes++;
                }),
            onFeedback: () => feedback++))));
    final track = find.byKey(const ValueKey('spring-track'));
    final thumb = find.byKey(const ValueKey('spring-thumb'));
    final start = t.getTopLeft(thumb).dx;
    final g = await t.startGesture(t.getCenter(track));
    await g.moveBy(const Offset(300, 0));
    await t.pump();
    expect(changes, 0);
    expect(t.getTopLeft(thumb).dx, greaterThan(start));
    await g.moveBy(const Offset(300, 0));
    await g.up();
    await t.pumpAndSettle();
    expect(selected, true);
    expect(changes, 1);
    expect(feedback, 1);
    expect(t.getTopLeft(thumb).dx, closeTo(t.getTopRight(track).dx - 56, 1));
  });
  testWidgets('cancel drag restores committed value without callback',
      (t) async {
    int changes = 0;
    await t.pumpWidget(
        host(IosSpringToggle(selected: false, onChanged: (_) => changes++)));
    final track = find.byKey(const ValueKey('spring-track'));
    final thumb = find.byKey(const ValueKey('spring-thumb'));
    final start = t.getTopLeft(thumb).dx;
    final g = await t.startGesture(t.getCenter(track));
    await g.moveBy(const Offset(200, 0));
    await t.pump();
    await g.cancel();
    await t.pumpAndSettle();
    expect(changes, 0);
    expect(t.getTopLeft(thumb).dx, closeTo(start, 1));
  });
  testWidgets('reduced motion snaps and button remains usable', (t) async {
    bool selected = false;
    await t.pumpWidget(host(
        StatefulBuilder(
            builder: (c, set) => IosSpringToggle(
                selected: selected, onChanged: (v) => set(() => selected = v))),
        reduced: true));
    await t.tap(find.text('Move right'));
    await t.pump();
    expect(selected, true);
    final track = find.byKey(const ValueKey('spring-track'));
    expect(t.getTopLeft(find.byKey(const ValueKey('spring-thumb'))).dx,
        closeTo(t.getTopRight(track).dx - 56, 1));
  });
  testWidgets('rapid interruption converges to final controlled value',
      (t) async {
    bool selected = false;
    late StateSetter change;
    await t.pumpWidget(host(StatefulBuilder(builder: (c, set) {
      change = set;
      return IosSpringToggle(
          selected: selected, onChanged: (v) => set(() => selected = v));
    })));
    await t.tap(find.text('Move right'));
    await t.pump(const Duration(milliseconds: 40));
    change(() => selected = false);
    await t.pumpAndSettle();
    expect(
        t.getTopLeft(find.byKey(const ValueKey('spring-thumb'))).dx,
        closeTo(t.getTopLeft(find.byKey(const ValueKey('spring-track'))).dx + 8,
            1));
  });
  testWidgets('swipe reveals but does not commit; explicit action commits',
      (t) async {
    int actions = 0;
    await t.pumpWidget(
        host(IosSwipeReveal(label: 'Item', onAction: () => actions++)));
    await t.drag(
        find.byKey(const ValueKey('swipe-row')), const Offset(-180, 0));
    await t.pumpAndSettle();
    expect(find.text('Pin item'), findsOneWidget);
    expect(actions, 0);
    await t.tap(find.text('Pin item'));
    await t.pumpAndSettle();
    expect(actions, 1);
    expect(find.text('Pin item'), findsNothing);
  });
  testWidgets('rejected controlled selection rolls back without haptic',
      (t) async {
    int requests = 0, feedback = 0;
    await t.pumpWidget(host(IosSpringToggle(
        selected: false,
        onChanged: (_) => requests++,
        onFeedback: () => feedback++)));
    final track = find.byKey(const ValueKey('spring-track'));
    final thumb = find.byKey(const ValueKey('spring-thumb'));
    final start = t.getTopLeft(thumb).dx;
    await t.drag(track, const Offset(600, 0));
    await t.pumpAndSettle();
    expect(requests, 1);
    expect(feedback, 0);
    expect(t.getTopLeft(thumb).dx, closeTo(start, 1));
    expect(find.text('Move right'), findsOneWidget);
  });
  testWidgets('enabling reduced motion during spring settles immediately',
      (t) async {
    bool selected = false, reduce = false;
    late StateSetter update;
    await t.pumpWidget(StatefulBuilder(builder: (context, set) {
      update = set;
      return host(
          IosSpringToggle(
              selected: selected, onChanged: (v) => set(() => selected = v)),
          reduced: reduce);
    }));
    await t.tap(find.text('Move right'));
    await t.pump();
    await t.pump(const Duration(milliseconds: 32));
    update(() => reduce = true);
    await t.pump();
    final track = find.byKey(const ValueKey('spring-track'));
    expect(t.getTopLeft(find.byKey(const ValueKey('spring-thumb'))).dx,
        closeTo(t.getTopRight(track).dx - 56, 1));
    final animation = t
        .widget<AnimatedBuilder>(
            find.descendant(of: track, matching: find.byType(AnimatedBuilder)))
        .animation as AnimationController;
    expect(animation.isAnimating, false);
    final endpoint =
        t.getTopLeft(find.byKey(const ValueKey('spring-thumb'))).dx;
    await t.pump(const Duration(milliseconds: 200));
    expect(
        t.getTopLeft(find.byKey(const ValueKey('spring-thumb'))).dx, endpoint);
  });
  testWidgets('swipe mirrors in RTL and supports alternative button',
      (t) async {
    await t.pumpWidget(host(IosSwipeReveal(label: 'Item', onAction: () {}),
        direction: TextDirection.rtl));
    await t.drag(find.byKey(const ValueKey('swipe-row')), const Offset(180, 0));
    await t.pumpAndSettle();
    expect(find.text('Pin item'), findsOneWidget);
    await t.tap(find.text('Hide actions'));
    await t.pumpAndSettle();
    await t.tap(find.text('Show actions'));
    await t.pumpAndSettle();
    expect(find.text('Pin item'), findsOneWidget);
  });
  testWidgets('morph control has intermediate geometry and final target',
      (t) async {
    bool expanded = false;
    await t.pumpWidget(host(StatefulBuilder(
        builder: (c, set) => IosMorphControl(
            expanded: expanded,
            onToggle: () => set(() => expanded = !expanded)))));
    final surface = find.byKey(const ValueKey('morph-surface'));
    final initial = t.getSize(surface).width;
    await t.tap(find.text('Tools'));
    await t.pump();
    await t.pump(const Duration(milliseconds: 80));
    final mid = t.getSize(surface).width;
    await t.pumpAndSettle();
    expect(mid, greaterThan(initial));
    expect(t.getSize(surface).width, greaterThanOrEqualTo(mid));
    expect(find.text('Close tools'), findsOneWidget);
  });
  testWidgets('scroll response bounded and reduced motion identity', (t) async {
    for (final reduced in [false, true]) {
      await t.pumpWidget(host(
          const IosScrollAccent(offset: 1000, child: Text('Decorative')),
          reduced: reduced));
      final transform =
          t.widget<Transform>(find.byKey(const ValueKey('scroll-accent')));
      expect(transform.transform.entry(0, 0), closeTo(reduced ? 1 : .92, .001));
    }
  });
  testWidgets('shared element is disabled under reduced motion', (t) async {
    await t.pumpWidget(host(
        const IosSharedElement(tag: 'x', child: Text('Tile')),
        reduced: true));
    expect(t.widget<HeroMode>(find.byType(HeroMode)).enabled, false);
  });
  testWidgets('haptics only request platform feedback when enabled', (t) async {
    final calls = <MethodCall>[];
    final messenger =
        TestDefaultBinaryMessengerBinding.instance.defaultBinaryMessenger;
    messenger.setMockMethodCallHandler(SystemChannels.platform, (call) async {
      calls.add(call);
      return null;
    });
    addTearDown(() =>
        messenger.setMockMethodCallHandler(SystemChannels.platform, null));
    await iosSelectionFeedback(enabled: false);
    await iosSelectionFeedback(enabled: true);
    expect(calls.where((c) => c.method == 'HapticFeedback.vibrate').length, 1);
  });
}
