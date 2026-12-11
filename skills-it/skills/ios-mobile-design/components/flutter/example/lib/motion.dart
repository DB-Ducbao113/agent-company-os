import 'package:flutter/cupertino.dart';
import 'package:ios_design_kit/advanced_motion.dart';
import 'package:ios_design_kit/ios_design_kit.dart';

void main() => runApp(const MotionLabApp());

class MotionLabApp extends StatelessWidget {
  const MotionLabApp({super.key});
  @override
  Widget build(BuildContext context) =>
      const CupertinoApp(debugShowCheckedModeBanner: false, home: MotionLab());
}

class MotionLab extends StatefulWidget {
  const MotionLab({super.key});
  @override
  State<MotionLab> createState() => _MotionLabState();
}

class _MotionLabState extends State<MotionLab> {
  bool selected = false,
      expanded = false,
      haptics = false,
      pinned = false,
      reduce = false;
  final scroll = ScrollController();
  @override
  void dispose() {
    scroll.dispose();
    super.dispose();
  }

  Widget sample(BuildContext context, String title, List<Widget> children) =>
      IosSection(title: title, children: [
        Padding(
            padding: const EdgeInsets.all(16),
            child: Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: children))
      ]);
  @override
  Widget build(BuildContext context) => MediaQuery(
      data: MediaQuery.of(context).copyWith(
          disableAnimations:
              reduce || MediaQuery.of(context).disableAnimations),
      child: Builder(
          builder: (context) => CupertinoPageScaffold(
              backgroundColor: IosTokens.background(context),
              navigationBar:
                  const CupertinoNavigationBar(middle: Text('Motion lab')),
              child: SafeArea(
                  child: ListView(
                      controller: scroll,
                      padding: const EdgeInsets.all(16),
                      children: [
                    AnimatedBuilder(
                        animation: scroll,
                        builder: (context, _) => IosScrollAccent(
                            offset: scroll.hasClients ? scroll.offset : 0,
                            child: const Text('Motion & gestures',
                                style: TextStyle(
                                    fontSize: 27,
                                    fontWeight: FontWeight.w600)))),
                    const SizedBox(height: 16),
                    IosSection(title: 'Preferences', children: [
                      IosToggleRow(
                          label: 'Reduce Motion',
                          value: reduce,
                          onChanged: (v) => setState(() => reduce = v)),
                      IosToggleRow(
                          label: 'Haptic feedback',
                          value: haptics,
                          onChanged: (v) => setState(() => haptics = v)),
                    ]),
                    const SizedBox(height: 20),
                    sample(context, 'Spring drag', [
                      IosSpringToggle(
                          selected: selected,
                          onChanged: (v) => setState(() => selected = v),
                          onFeedback: () =>
                              iosSelectionFeedback(enabled: haptics)),
                    ]),
                    const SizedBox(height: 20),
                    sample(context, 'Swipe actions', [
                      IosSwipeReveal(
                          label: pinned
                              ? 'Pinned item'
                              : 'Swipe left to reveal actions',
                          onAction: () => setState(() => pinned = true)),
                    ]),
                    const SizedBox(height: 20),
                    sample(context, 'Shape morph', [
                      IosMorphControl(
                          expanded: expanded,
                          onToggle: () => setState(() => expanded = !expanded)),
                    ]),
                    const SizedBox(height: 20),
                    sample(context, 'Shared element', [
                      CupertinoButton(
                          padding: EdgeInsets.zero,
                          onPressed: () {
                            final reduced = IosMotion.reduced(context);
                            final page = Builder(
                                builder: (context) => MediaQuery(
                                    data: MediaQuery.of(context).copyWith(
                                        disableAnimations: reduced ||
                                            MediaQuery.of(context)
                                                .disableAnimations),
                                    child: const MotionDetail()));
                            Navigator.of(context).push(reduced
                                ? PageRouteBuilder<void>(
                                    pageBuilder: (_, __, ___) => page,
                                    transitionDuration: Duration.zero,
                                    reverseTransitionDuration: Duration.zero)
                                : CupertinoPageRoute<void>(
                                    builder: (_) => page));
                          },
                          child: const IosSharedElement(
                              tag: 'motion-sample',
                              child: MotionTile(size: 96))),
                    ]),
                    const SizedBox(height: 24),
                  ])))));
}

class MotionTile extends StatelessWidget {
  const MotionTile({super.key, required this.size});
  final double size;
  @override
  Widget build(BuildContext context) => Container(
      width: size,
      height: size,
      decoration: BoxDecoration(
          color: IosTokens.surface(context),
          borderRadius: BorderRadius.circular(24),
          border: Border.all(color: IosTokens.secondary(context))),
      child: Icon(CupertinoIcons.waveform_path,
          size: size * .42, color: IosTokens.actionText(context)));
}

class MotionDetail extends StatelessWidget {
  const MotionDetail({super.key});
  @override
  Widget build(BuildContext context) => CupertinoPageScaffold(
      backgroundColor: IosTokens.background(context),
      navigationBar:
          const CupertinoNavigationBar(middle: Text('Motion detail')),
      child: SafeArea(
          child: Center(
              child: Column(mainAxisSize: MainAxisSize.min, children: [
        const IosSharedElement(
            tag: 'motion-sample', child: MotionTile(size: 220)),
        const SizedBox(height: 24),
        Padding(
            padding: const EdgeInsets.all(16),
            child: IosAction(
                label: 'Back', onPressed: () => Navigator.pop(context))),
      ]))));
}
