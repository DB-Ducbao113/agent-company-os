import 'dart:convert';
import 'package:flutter/cupertino.dart';
import 'package:flutter/services.dart';
import 'ios_design_kit.dart';

class FlowLabApp extends StatelessWidget {
  const FlowLabApp({super.key, required this.catalog});
  final List<Map<String, dynamic>> catalog;
  static Future<List<Map<String, dynamic>>> load() async {
    final data = jsonDecode(await rootBundle
            .loadString('packages/ios_design_kit/assets/user-flows.json'))
        as Map<String, dynamic>;
    return (data['flows'] as List).cast<Map<String, dynamic>>();
  }

  @override
  Widget build(BuildContext context) => CupertinoApp(
        debugShowCheckedModeBanner: false,
        home: FlowLab(catalog: catalog),
      );
}

class FlowLab extends StatelessWidget {
  const FlowLab({super.key, required this.catalog});
  final List<Map<String, dynamic>> catalog;
  @override
  Widget build(BuildContext context) => CupertinoPageScaffold(
        backgroundColor: IosTokens.background(context),
        navigationBar: const CupertinoNavigationBar(middle: Text('User flows')),
        child: SafeArea(
            child: ListView(padding: const EdgeInsets.all(16), children: [
          const Text('Explore a flow',
              style: TextStyle(fontSize: 26, fontWeight: FontWeight.w600)),
          const SizedBox(height: 16),
          IosSection(title: 'Interactive examples', children: [
            for (final flow in catalog)
              IosRow(
                  key: ValueKey('flow-${flow['id']}'),
                  title: flow['title'] as String,
                  onTap: () => Navigator.of(context).push(
                      CupertinoPageRoute<void>(
                          builder: (_) => FlowScreen(flow: flow)))),
          ]),
        ])),
      );
}

class FlowScreen extends StatefulWidget {
  const FlowScreen({super.key, required this.flow});
  final Map<String, dynamic> flow;
  @override
  State<FlowScreen> createState() => _FlowScreenState();
}

class _FlowScreenState extends State<FlowScreen> {
  late String current = widget.flow['initial'] as String;
  @override
  Widget build(BuildContext context) {
    final states = (widget.flow['states'] as List).cast<Map<String, dynamic>>();
    final state = states.singleWhere((s) => s['id'] == current);
    final actions = (widget.flow['transitions'] as List)
        .cast<Map<String, dynamic>>()
        .where((e) => e['from'] == current)
        .toList();
    return CupertinoPageScaffold(
      backgroundColor: IosTokens.background(context),
      navigationBar: CupertinoNavigationBar(
          middle: const Text('Flow example'),
          trailing: CupertinoButton(
              padding: EdgeInsets.zero,
              minimumSize: const Size(44, 44),
              onPressed: () =>
                  setState(() => current = widget.flow['initial'] as String),
              child: const Text('Reset'))),
      child: SafeArea(
          child: ListView(
              key: const ValueKey('flow-scroll'),
              padding: const EdgeInsets.all(16),
              children: [
            Text(widget.flow['title'] as String,
                style: TextStyle(
                    fontSize: 13, color: IosTokens.secondary(context))),
            const SizedBox(height: 12),
            Text(state['title'] as String,
                key: const ValueKey('state-title'),
                style:
                    const TextStyle(fontSize: 26, fontWeight: FontWeight.w600)),
            const SizedBox(height: 12),
            Text(state['message'] as String,
                key: const ValueKey('state-message')),
            const SizedBox(height: 24),
            for (final (i, edge) in actions.indexed) ...[
              IosAction(
                  key: ValueKey('action-${edge['action']}'),
                  label: edge['action'] as String,
                  primary: i == 0,
                  onPressed: () =>
                      setState(() => current = edge['to'] as String)),
              const SizedBox(height: 12),
            ],
            if (state['terminal'] == true)
              IosAction(
                  key: const ValueKey('flow-done'),
                  label: 'Back to flows',
                  onPressed: () => Navigator.of(context).pop()),
          ])),
    );
  }
}
