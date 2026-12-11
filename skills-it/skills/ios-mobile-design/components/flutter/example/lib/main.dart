import 'package:flutter/cupertino.dart';
import 'package:ios_design_kit/ios_design_kit.dart';

void main() => runApp(const KitDemoApp());

class KitDemoApp extends StatelessWidget {
  const KitDemoApp({super.key, this.brightness, this.reduceMotion = false});
  final Brightness? brightness;
  final bool reduceMotion;
  @override
  Widget build(BuildContext context) => CupertinoApp(
        debugShowCheckedModeBanner: false,
        theme: CupertinoThemeData(brightness: brightness),
        builder: (c, child) => MediaQuery(
            data: MediaQuery.of(c).copyWith(
                disableAnimations:
                    reduceMotion || MediaQuery.of(c).disableAnimations),
            child: child!),
        home: const KitDemo(),
      );
}

class KitDemo extends StatefulWidget {
  const KitDemo({super.key});
  @override
  State<KitDemo> createState() => _KitDemoState();
}

class _KitDemoState extends State<KitDemo> {
  int period = 0;
  double progress = .64;
  bool reminders = true;
  bool opaque = true;
  String query = '';
  IosStateKind kind = IosStateKind.empty;
  final search = TextEditingController();
  @override
  void dispose() {
    search.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => CupertinoPageScaffold(
      backgroundColor: IosTokens.background(context),
      navigationBar: const CupertinoNavigationBar(middle: Text('Design kit')),
      child: SafeArea(
          child: ListView(padding: const EdgeInsets.all(16), children: [
        const Text('Your activity',
            style: TextStyle(fontSize: 26, fontWeight: FontWeight.w600)),
        const SizedBox(height: 16),
        IosSegments<int>(
            items: const {0: 'Week', 1: 'Month', 2: 'Year'},
            value: period,
            onChanged: (v) => setState(() => period = v)),
        const SizedBox(height: 12),
        IosStateTransition(
            child: IosMetric(
                key: ValueKey(period),
                label: 'Distance',
                value: ['24.8', '96.2', '812'][period],
                unit: 'km')),
        const SizedBox(height: 12),
        IosSection(title: 'Goal', children: [
          Padding(
              padding: const EdgeInsets.all(16),
              child: Column(children: [
                IosProgress(label: 'Weekly goal', value: progress),
                const SizedBox(height: 16),
                IosAction(
                    label: 'Add progress',
                    onPressed: () => setState(() => progress =
                        (progress + .12).clamp(0.0, 1.0).toDouble())),
              ])),
        ]),
        const SizedBox(height: 24),
        IosSection(title: 'Preferences', children: [
          IosToggleRow(
              label: 'Reminders',
              value: reminders,
              onChanged: (v) => setState(() => reminders = v)),
          const IosDisclosure(
              title: 'Goal details',
              child: Text('Your target is 40 km this week.')),
          IosRow(
              title: 'Activity options',
              subtitle: 'Choose a view',
              icon: CupertinoIcons.slider_horizontal_3,
              onTap: () async {
                final result = await showIosActionSheet<String>(context,
                    title: 'Activity options',
                    actions: const {'reset': 'Reset progress'});
                if (mounted && result == 'reset') setState(() => progress = 0);
              }),
          IosToggleRow(
              label: 'Opaque controls',
              value: opaque,
              onChanged: (v) => setState(() => opaque = v)),
        ]),
        const SizedBox(height: 16),
        IosControlSurface(
            reduceTransparency: opaque,
            child: IosSearch(
                controller: search,
                placeholder: 'Search states',
                onChanged: (v) => setState(() => query = v))),
        const SizedBox(height: 12),
        IosSection(title: 'State examples', children: [
          for (final state in IosStateKind.values
              .where((s) => s.name.contains(query.toLowerCase())))
            IosRow(
                title: state.name, onTap: () => setState(() => kind = state)),
        ]),
        IosStateTransition(
            child: IosStatePanel(
                key: ValueKey(kind),
                kind: kind,
                title: kind.name,
                message: 'A clear message and recovery action belong here.',
                actionLabel: 'Reset',
                onAction: () => setState(() => kind = IosStateKind.empty))),
      ])));
}
