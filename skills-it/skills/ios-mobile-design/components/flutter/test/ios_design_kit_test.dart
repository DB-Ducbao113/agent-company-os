import 'package:flutter/cupertino.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:ios_design_kit/ios_design_kit.dart';

Widget host(Widget child,
        {bool reduced = false,
        double scale = 1,
        Brightness brightness = Brightness.light}) =>
    CupertinoApp(
        theme: CupertinoThemeData(brightness: brightness),
        home: Builder(
            builder: (context) => MediaQuery(
                data: MediaQuery.of(context).copyWith(
                    disableAnimations: reduced,
                    textScaler: TextScaler.linear(scale)),
                child: CupertinoPageScaffold(
                    child: SafeArea(
                        child: SingleChildScrollView(
                            child: Padding(
                                padding: const EdgeInsets.all(16),
                                child: child)))))));

void main() {
  testWidgets('action busy prevents duplicate execution', (tester) async {
    var count = 0;
    await tester
        .pumpWidget(host(IosAction(label: 'Save', onPressed: () => count++)));
    await tester.tap(find.text('Save'));
    await tester.pumpAndSettle();
    expect(count, 1);
    await tester.pumpWidget(
        host(IosAction(label: 'Saving', busy: true, onPressed: () => count++)));
    await tester.tap(find.text('Saving'), warnIfMissed: false);
    await tester.pump();
    expect(count, 1);
  });
  testWidgets('reduced motion swaps state immediately', (tester) async {
    await tester.pumpWidget(host(
        const IosStateTransition(child: Text('Old', key: ValueKey(1))),
        reduced: true));
    await tester.pumpWidget(host(
        const IosStateTransition(child: Text('New', key: ValueKey(2))),
        reduced: true));
    expect(find.text('Old'), findsNothing);
    expect(find.text('New'), findsOneWidget);
    expect(find.byType(AnimatedSwitcher), findsNothing);
  });
  testWidgets('normal state transition completes and supports interruption',
      (tester) async {
    await tester.pumpWidget(
        host(const IosStateTransition(child: Text('First', key: ValueKey(1)))));
    await tester.pumpWidget(host(
        const IosStateTransition(child: Text('Second', key: ValueKey(2)))));
    await tester.pump(const Duration(milliseconds: 40));
    await tester.pumpWidget(
        host(const IosStateTransition(child: Text('Third', key: ValueKey(3)))));
    await tester.pumpAndSettle();
    expect(find.text('First'), findsNothing);
    expect(find.text('Second'), findsNothing);
    expect(find.text('Third'), findsOneWidget);
  });
  testWidgets('disclosure expands and collapses in reduced motion',
      (tester) async {
    await tester.pumpWidget(host(
        const IosDisclosure(title: 'Details', child: Text('Inside')),
        reduced: true));
    expect(find.text('Inside'), findsNothing);
    await tester.tap(find.text('Details'));
    await tester.pumpAndSettle();
    expect(find.text('Inside'), findsOneWidget);
    await tester.tap(find.text('Details'));
    await tester.pumpAndSettle();
    expect(find.text('Inside'), findsNothing);
  });
  testWidgets('progress handles bounds and nonfinite values', (tester) async {
    for (final item in [
      (2.0, '100%'),
      (-1.0, '0%'),
      (double.nan, '0%'),
      (.45, '45%')
    ]) {
      await tester.pumpWidget(
          host(IosProgress(label: 'Goal', value: item.$1), reduced: true));
      await tester.pumpAndSettle();
      expect(find.text(item.$2), findsOneWidget);
      expect(tester.takeException(), isNull);
    }
  });
  testWidgets('segmented control selects value', (tester) async {
    int selected = 0;
    await tester.pumpWidget(host(StatefulBuilder(
        builder: (c, setState) => IosSegments<int>(
            items: const {0: 'Week', 1: 'Month', 2: 'Year'},
            value: selected,
            onChanged: (v) => setState(() => selected = v)))));
    await tester.tap(find.text('Month'));
    await tester.pumpAndSettle();
    expect(selected, 1);
  });
  testWidgets('sheet cancellation returns null and selection returns value',
      (tester) async {
    String? result = 'initial';
    await tester.pumpWidget(host(Builder(
        builder: (context) => IosAction(
            label: 'Open',
            onPressed: () async {
              result = await showIosActionSheet<String>(context,
                  title: 'Options', actions: const {'reset': 'Reset'});
            }))));
    await tester.tap(find.text('Open'));
    await tester.pumpAndSettle();
    await tester.tap(find.text('Cancel'));
    await tester.pumpAndSettle();
    expect(result, isNull);
    await tester.tap(find.text('Open'));
    await tester.pumpAndSettle();
    await tester.tap(find.text('Reset'));
    await tester.pumpAndSettle();
    expect(result, 'reset');
  });
  testWidgets('narrow layout and scaled text render in light and dark',
      (tester) async {
    tester.view.physicalSize = const Size(320, 640);
    tester.view.devicePixelRatio = 1;
    addTearDown(tester.view.resetPhysicalSize);
    addTearDown(tester.view.resetDevicePixelRatio);
    for (final mode in Brightness.values) {
      await tester.pumpWidget(host(
          Column(children: [
            const IosMetric(
                label: 'Distance', value: '123.45', unit: 'kilometers'),
            IosSection(title: 'Preferences', children: [
              IosToggleRow(
                  label: 'A longer localized preference name',
                  value: true,
                  onChanged: (_) {}),
              IosRow(
                  title: 'Activity details',
                  subtitle: 'A longer localized description',
                  onTap: () {}),
            ]),
            const IosProgress(label: 'Weekly goal', value: .7),
            const IosStatePanel(
                kind: IosStateKind.offline,
                title: 'Offline',
                message: 'Your data is stored locally.'),
            IosAction(label: 'Continue with a longer label', onPressed: () {}),
          ]),
          brightness: mode,
          scale: 2,
          reduced: true));
      await tester.pumpAndSettle();
      expect(tester.takeException(), isNull);
    }
  });
  testWidgets('opaque control surface uses solid background', (tester) async {
    await tester
        .pumpWidget(host(const IosControlSurface(child: Text('Controls'))));
    final decorated = tester.widget<DecoratedBox>(find
        .descendant(
            of: find.byType(IosControlSurface),
            matching: find.byType(DecoratedBox))
        .first);
    expect((decorated.decoration as BoxDecoration).color!.a, 1);
  });
}
