import 'dart:collection';
import 'dart:convert';
import 'dart:io';
import 'package:flutter/cupertino.dart';
import 'package:flutter/rendering.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:ios_design_kit/flow_lab.dart';
import 'package:ios_design_kit/ios_design_kit.dart';

List<Map<String, dynamic>> pathTo(Map<String, dynamic> flow, String target) {
  final queue = Queue<List<Map<String, dynamic>>>();
  queue.add([]);
  final seen = <String>{};
  final edges = (flow['transitions'] as List).cast<Map<String, dynamic>>();
  while (queue.isNotEmpty) {
    final path = queue.removeFirst();
    final state = (path.isEmpty ? flow['initial'] : path.last['to']) as String;
    if (state == target) return path;
    if (!seen.add(state)) continue;
    for (final edge in edges.where((e) => e['from'] == state)) {
      queue.add([...path, edge]);
    }
  }
  throw StateError('Unreachable: $target');
}

void main() {
  final data = jsonDecode(File('assets/user-flows.json').readAsStringSync())
      as Map<String, dynamic>;
  final flows = (data['flows'] as List).cast<Map<String, dynamic>>();
  for (final flow in flows) {
    testWidgets('${flow['id']}: every transition via rendered controls',
        (tester) async {
      final states = {for (final s in flow['states'] as List) s['id']: s};
      for (final edge
          in (flow['transitions'] as List).cast<Map<String, dynamic>>()) {
        await tester.pumpWidget(const SizedBox.shrink());
        await tester.pumpWidget(FlowLabApp(catalog: [flow]));
        await tester.tap(find.byKey(ValueKey('flow-${flow['id']}')));
        await tester.pumpAndSettle();
        for (final step in [...pathTo(flow, edge['from'] as String), edge]) {
          final action = find.byKey(ValueKey('action-${step['action']}'));
          await tester.ensureVisible(action);
          await tester.tap(action);
          await tester.pumpAndSettle();
          expect(
              tester
                  .widget<Text>(find.byKey(const ValueKey('state-title')))
                  .data,
              states[step['to']]['title']);
          expect(tester.takeException(), isNull);
        }
      }
    });
  }
  testWidgets(
      'workout recovery requires explicit start and finish confirmation',
      (tester) async {
    final flow = flows.singleWhere((f) => f['id'] == 'workout');
    await tester.pumpWidget(FlowLabApp(catalog: [flow]));
    await tester.tap(find.byKey(const ValueKey('flow-workout')));
    await tester.pumpAndSettle();
    Future<void> tap(String action) async {
      final item = find.byKey(ValueKey('action-$action'));
      await tester.ensureVisible(item);
      await tester.tap(item);
      await tester.pumpAndSettle();
    }

    await tap('Location denied');
    await tap('Return from settings');
    expect(find.text('Activity setup'), findsOneWidget);
    expect(find.text('Recording'), findsNothing);
    await tap('Start');
    await tap('Pause');
    await tap('Finish');
    await tap('Cancel');
    expect(find.text('Paused'), findsOneWidget);
    await tap('Finish');
    await tap('Save offline');
    expect(find.text('Saved locally'), findsOneWidget);
    await tap('Retry sync');
    expect(find.text('Activity saved'), findsOneWidget);
    await tester.tap(find.byKey(const ValueKey('flow-done')));
    await tester.pumpAndSettle();
    expect(find.text('Explore a flow'), findsOneWidget);
  });
  testWidgets('measured UI geometry and large-text layout matrix',
      (tester) async {
    final semantics = tester.ensureSemantics();
    addTearDown(tester.view.resetPhysicalSize);
    addTearDown(tester.view.resetDevicePixelRatio);
    String hex(Color color) =>
        '#${(color.toARGB32() & 0xffffff).toRadixString(16).padLeft(6, '0')}';
    final screens = <Map<String, dynamic>>[];
    for (final width in [320.0, 390.0, 430.0]) {
      for (final theme in Brightness.values) {
        for (final scale in [1.0, 2.0]) {
          tester.view.physicalSize = Size(width, 900);
          tester.view.devicePixelRatio = 1;
          await tester.pumpWidget(CupertinoApp(
              theme: CupertinoThemeData(brightness: theme),
              home: Builder(
                  builder: (context) => MediaQuery(
                      data: MediaQuery.of(context).copyWith(
                          textScaler: TextScaler.linear(scale),
                          disableAnimations: true),
                      child: CupertinoPageScaffold(
                          backgroundColor: IosTokens.background(context),
                          child: SafeArea(
                              child: SingleChildScrollView(
                                  child: Padding(
                                      padding: const EdgeInsets.all(16),
                                      child: Column(
                                          crossAxisAlignment:
                                              CrossAxisAlignment.stretch,
                                          children: [
                                            const IosMetric(
                                                key: ValueKey('metric'),
                                                label: 'Distance',
                                                value: '24.8',
                                                unit: 'km'),
                                            const SizedBox(height: 12),
                                            IosAction(
                                                key: const ValueKey('primary'),
                                                label: 'Continue',
                                                onPressed: () {}),
                                            const SizedBox(height: 12),
                                            IosAction(
                                                key:
                                                    const ValueKey('secondary'),
                                                label: 'Cancel',
                                                onPressed: () {},
                                                primary: false),
                                          ])))))))));
          await tester.pumpAndSettle();
          expect(tester.takeException(), isNull);
          final elements = <Map<String, dynamic>>[];
          for (final id in ['metric', 'primary', 'secondary']) {
            final parent = find.byKey(ValueKey(id));
            final hit = id == 'metric'
                ? parent
                : find.descendant(
                    of: parent, matching: find.byType(CupertinoButton));
            final r = tester.getRect(hit);
            elements.add({
              'id': id,
              'bounds': [r.left, r.top, r.width, r.height],
              'must_be_visible': true,
              'interactive': id != 'metric',
              if (id != 'metric')
                'accessible_label': tester.getSemantics(hit).label,
            });
            final box = tester.widget<DecoratedBox>(find
                .descendant(of: parent, matching: find.byType(DecoratedBox))
                .first);
            final decoration = box.decoration;
            final ownBackground = decoration is BoxDecoration
                ? decoration.color
                : decoration is ShapeDecoration
                    ? decoration.color
                    : null;
            final background = ownBackground ??
                tester
                    .widget<CupertinoPageScaffold>(
                        find.byType(CupertinoPageScaffold))
                    .backgroundColor;
            final texts =
                find.descendant(of: parent, matching: find.byType(Text));
            for (final (index, element) in texts.evaluate().indexed) {
              final paragraph = element.renderObject! as RenderParagraph;
              final span = paragraph.text;
              final pos = paragraph.localToGlobal(Offset.zero);
              final style = span.style;
              final font = style?.fontSize;
              final fg = style?.color;
              elements.add({
                'id': '$id-text-$index',
                'bounds': [
                  pos.dx,
                  pos.dy,
                  paragraph.size.width,
                  paragraph.size.height
                ],
                'must_be_visible': true,
                'text': true,
                'clipped': paragraph.didExceedMaxLines ||
                    paragraph.textSize.height > paragraph.size.height + .5 ||
                    paragraph.textSize.width > paragraph.size.width + .5,
                if (font != null) 'font_size': font,
                'min_font_size': 13,
                if (fg != null && background != null && background.a == 1) ...{
                  'foreground': hex(Color.alphaBlend(fg, background)),
                  'background': hex(background),
                  'min_contrast': (font ?? 0) >= 24 ? 3 : 4.5,
                },
              });
            }
          }
          screens.add({
            'id': '${width.toInt()}-${theme.name}-$scale',
            'viewport': [0, 0, width, 900],
            'required_rules': [
              'bounds',
              'touch',
              'label',
              'text_clipping',
              'typography',
              'contrast',
              'overlap',
              'spacing',
              'consistency'
            ],
            'elements': elements,
            'non_overlapping': [
              ['metric', 'primary'],
              ['primary', 'secondary']
            ],
            'consistent': [
              {
                'elements': ['primary-text-0', 'secondary-text-0'],
                'field': 'font_size'
              },
            ],
            'gaps': [
              {
                'before': 'metric',
                'after': 'primary',
                'axis': 'y',
                'expected': 12
              },
              {
                'before': 'primary',
                'after': 'secondary',
                'axis': 'y',
                'expected': 12
              }
            ]
          });
        }
      }
    }
    tester.view.resetPhysicalSize();
    tester.view.resetDevicePixelRatio();
    semantics.dispose();
    final output = Platform.environment['IOS_QA_GEOMETRY'];
    if (output != null)
      File(output).writeAsStringSync(jsonEncode({
        'evidence':
            'Flutter widget test actual logical render bounds, paragraph clipping, font sizes, semantics labels and resolved opaque color pairs; VoiceOver traversal not measured',
        'screens': screens
      }));
  });
}
