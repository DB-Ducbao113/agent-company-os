library;

import 'package:flutter/cupertino.dart';
import 'clicky_press.dart';

/// Example tokens; the integrating product owns its actual theme.
abstract final class IosTokens {
  static const double gap = 12;
  static const double inset = 16;
  static const double radius = 16;
  static const double touch = 44;
  static Color surface(BuildContext c) => CupertinoDynamicColor.resolve(
      CupertinoColors.secondarySystemGroupedBackground, c);
  static Color background(BuildContext c) =>
      CupertinoDynamicColor.resolve(CupertinoColors.systemGroupedBackground, c);
  static double contrast(Color foreground, Color background) {
    final a = Color.alphaBlend(foreground, background).computeLuminance();
    final b = background.computeLuminance();
    return a >= b ? (a + .05) / (b + .05) : (b + .05) / (a + .05);
  }

  /// Preserve the proposed color when it meets the normal-text target.
  /// Adjust only against explicitly known, opaque surfaces.
  static Color readable(Color proposed, List<Color> backgrounds) {
    if (backgrounds.any((c) => c.a != 1)) return proposed;
    bool passes(Color c) => backgrounds.every((b) => contrast(c, b) >= 4.5);
    if (passes(proposed)) return proposed;
    for (var step = 1; step <= 20; step++) {
      for (final end in [CupertinoColors.black, CupertinoColors.white]) {
        final candidate = Color.lerp(proposed, end, step / 20)!;
        if (passes(candidate)) return candidate;
      }
    }
    // A single foreground may not work on arbitrarily mixed surfaces.
    return proposed;
  }

  static Color secondary(BuildContext c) => readable(
      CupertinoDynamicColor.resolve(CupertinoColors.secondaryLabel, c),
      [surface(c), background(c)]);
  static Color actionText(BuildContext c) =>
      readable(CupertinoTheme.of(c).primaryColor, [surface(c), background(c)]);
}

/// Deliberate custom transition timing, not measured Apple animation constants.
abstract final class IosMotion {
  static const quick = Duration(milliseconds: 160);
  static const standard = Duration(milliseconds: 240);
  static const curve = Curves.easeOutCubic;
  static bool reduced(BuildContext c) =>
      MediaQuery.maybeOf(c)?.disableAnimations ?? false;
  static Duration duration(BuildContext c, Duration nominal) =>
      reduced(c) ? Duration.zero : nominal;
}

class IosAction extends StatelessWidget {
  const IosAction(
      {super.key,
      required this.label,
      this.onPressed,
      this.primary = true,
      this.busy = false});
  final String label;
  final VoidCallback? onPressed;
  final bool primary, busy;
  @override
  Widget build(BuildContext context) {
    final child = Row(
        mainAxisSize: MainAxisSize.min,
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          if (busy) ...[
            const CupertinoActivityIndicator(animating: false),
            const SizedBox(width: 8)
          ],
          Flexible(child: Text(label, textAlign: TextAlign.center)),
        ]);
    final callback = busy ? null : onPressed;
    final theme = CupertinoTheme.of(context);
    final fill =
        IosTokens.readable(theme.primaryColor, [theme.primaryContrastingColor]);
    return Semantics(
      liveRegion: busy,
      child: SizedBox(
          width: double.infinity,
          child: ClickyPress(
              enabled: callback != null,
              child: primary
                  ? CupertinoButton.filled(
                      minimumSize: const Size(44, 44),
                      color: fill,
                      onPressed: callback,
                      child: child)
                  : CupertinoButton(
                      minimumSize: const Size(44, 44),
                      foregroundColor: callback == null
                          ? null
                          : IosTokens.actionText(context),
                      onPressed: callback,
                      child: child))),
    );
  }
}

class IosSection extends StatelessWidget {
  const IosSection({super.key, required this.title, required this.children});
  final String title;
  final List<Widget> children;
  @override
  Widget build(BuildContext context) =>
      Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        Padding(
            padding: const EdgeInsetsDirectional.only(start: 4, bottom: 8),
            child: Semantics(
                header: true,
                child: Text(title,
                    style: TextStyle(
                        fontSize: 13,
                        fontWeight: FontWeight.w600,
                        color: IosTokens.secondary(context))))),
        DecoratedBox(
            decoration: BoxDecoration(
                color: IosTokens.surface(context),
                borderRadius: BorderRadius.circular(IosTokens.radius)),
            child: Column(children: children)),
      ]);
}

class IosRow extends StatelessWidget {
  const IosRow(
      {super.key,
      required this.title,
      this.subtitle,
      this.icon,
      this.onTap,
      this.trailingIcon = CupertinoIcons.chevron_forward});
  final String title;
  final String? subtitle;
  final IconData? icon;
  final IconData? trailingIcon;
  final VoidCallback? onTap;
  @override
  Widget build(BuildContext context) {
    final content = Row(children: [
      if (icon != null) ...[Icon(icon, size: 22), const SizedBox(width: 12)],
      Expanded(
          child:
              Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        Text(title),
        if (subtitle != null)
          Text(subtitle!,
              style:
                  TextStyle(fontSize: 13, color: IosTokens.secondary(context))),
      ])),
      if (onTap != null && trailingIcon != null) Icon(trailingIcon, size: 16),
    ]);
    if (onTap == null)
      return Padding(padding: const EdgeInsets.all(16), child: content);
    return ClickyPress(
        pressedScale: .98,
        child: CupertinoButton(
            padding: const EdgeInsets.all(16),
            minimumSize: const Size(44, 44),
            foregroundColor: IosTokens.actionText(context),
            onPressed: onTap,
            child: content));
  }
}

class IosMetric extends StatelessWidget {
  const IosMetric(
      {super.key, required this.label, required this.value, this.unit});
  final String label, value;
  final String? unit;
  @override
  Widget build(BuildContext context) => Semantics(
      label: [label, value, if (unit != null) unit!].join(' '),
      excludeSemantics: true,
      child: DecoratedBox(
          decoration: BoxDecoration(
              color: IosTokens.surface(context),
              borderRadius: BorderRadius.circular(IosTokens.radius)),
          child: Padding(
              padding: const EdgeInsets.all(20),
              child: Column(
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    Text(label,
                        style: TextStyle(color: IosTokens.secondary(context))),
                    const SizedBox(height: 8),
                    Wrap(
                        crossAxisAlignment: WrapCrossAlignment.end,
                        spacing: 6,
                        children: [
                          Text(value,
                              style: const TextStyle(
                                  fontSize: 36,
                                  fontWeight: FontWeight.w600,
                                  letterSpacing: -1.5,
                                  fontFeatures: [
                                    FontFeature.tabularFigures()
                                  ])),
                          if (unit != null)
                            Padding(
                                padding: const EdgeInsets.only(bottom: 4),
                                child: Text(unit!,
                                    style: TextStyle(
                                        color: IosTokens.secondary(context)))),
                        ]),
                  ]))));
}

class IosSegments<T extends Object> extends StatelessWidget {
  const IosSegments(
      {super.key,
      required this.items,
      required this.value,
      required this.onChanged});
  final Map<T, String> items;
  final T value;
  final ValueChanged<T> onChanged;
  @override
  Widget build(BuildContext context) => SizedBox(
      width: double.infinity,
      child: CupertinoSlidingSegmentedControl<T>(
          groupValue: value,
          children: {
            for (final e in items.entries)
              e.key: Padding(
                  padding:
                      const EdgeInsets.symmetric(vertical: 10, horizontal: 4),
                  child: Text(e.value, textAlign: TextAlign.center))
          },
          onValueChanged: (v) {
            if (v != null) onChanged(v);
          }));
}

class IosSearch extends StatelessWidget {
  const IosSearch(
      {super.key,
      required this.controller,
      required this.onChanged,
      this.placeholder = 'Search'});
  final TextEditingController controller;
  final ValueChanged<String> onChanged;
  final String placeholder;
  @override
  Widget build(BuildContext context) => CupertinoSearchTextField(
      controller: controller, placeholder: placeholder, onChanged: onChanged);
}

class IosToggleRow extends StatelessWidget {
  const IosToggleRow(
      {super.key,
      required this.label,
      required this.value,
      required this.onChanged});
  final String label;
  final bool value;
  final ValueChanged<bool>? onChanged;
  @override
  Widget build(BuildContext context) => Padding(
      padding: const EdgeInsets.all(16),
      child: Row(children: [
        Expanded(child: Text(label)),
        Semantics(
            label: label,
            child: CupertinoSwitch(value: value, onChanged: onChanged)),
      ]));
}

enum IosStateKind { loading, empty, error, success, offline }

class IosStatePanel extends StatelessWidget {
  const IosStatePanel(
      {super.key,
      required this.kind,
      required this.title,
      required this.message,
      this.actionLabel,
      this.onAction});
  final IosStateKind kind;
  final String title, message;
  final String? actionLabel;
  final VoidCallback? onAction;
  @override
  Widget build(BuildContext context) {
    final icon = switch (kind) {
      IosStateKind.loading => CupertinoIcons.hourglass,
      IosStateKind.empty => CupertinoIcons.tray,
      IosStateKind.error => CupertinoIcons.exclamationmark_circle,
      IosStateKind.success => CupertinoIcons.checkmark_circle,
      IosStateKind.offline => CupertinoIcons.wifi_slash,
    };
    return Semantics(
        liveRegion: true,
        child: Padding(
            padding: const EdgeInsets.all(20),
            child: Column(children: [
              Icon(icon, size: 30, color: IosTokens.secondary(context)),
              const SizedBox(height: 12),
              Text(title,
                  textAlign: TextAlign.center,
                  style: const TextStyle(fontWeight: FontWeight.w600)),
              const SizedBox(height: 6),
              Text(message,
                  textAlign: TextAlign.center,
                  style: TextStyle(color: IosTokens.secondary(context))),
              if (actionLabel != null && onAction != null) ...[
                const SizedBox(height: 12),
                IosAction(
                    label: actionLabel!, onPressed: onAction, primary: false),
              ],
            ])));
  }
}

class IosProgress extends StatelessWidget {
  const IosProgress({super.key, required this.label, required this.value});
  final String label;
  final double value;
  @override
  Widget build(BuildContext context) {
    final v = value.isFinite ? value.clamp(0.0, 1.0).toDouble() : 0.0;
    final percent = '${(v * 100).round()}%';
    return Semantics(
        label: label,
        value: percent,
        excludeSemantics: true,
        child:
            Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
          Wrap(
              alignment: WrapAlignment.spaceBetween,
              spacing: 8,
              children: [Text(label), Text(percent)]),
          const SizedBox(height: 10),
          TweenAnimationBuilder<double>(
              tween: Tween(end: v),
              duration: IosMotion.duration(context, IosMotion.standard),
              curve: IosMotion.curve,
              builder: (context, amount, _) => ClipRRect(
                  borderRadius: BorderRadius.circular(5),
                  child: SizedBox(
                      height: 8,
                      child: Stack(fit: StackFit.expand, children: [
                        ColoredBox(
                            color: CupertinoDynamicColor.resolve(
                                CupertinoColors.systemFill, context)),
                        FractionallySizedBox(
                            alignment: AlignmentDirectional.centerStart,
                            widthFactor: amount,
                            child: ColoredBox(
                                color:
                                    CupertinoTheme.of(context).primaryColor)),
                      ])))),
        ]));
  }
}

/// A compact transition for content with no spatial navigation semantics.
class IosStateTransition extends StatelessWidget {
  const IosStateTransition({super.key, required this.child});
  final Widget child;
  @override
  Widget build(BuildContext context) => IosMotion.reduced(context)
      ? child
      : AnimatedSwitcher(
          duration: IosMotion.quick,
          switchInCurve: IosMotion.curve,
          switchOutCurve: Curves.easeIn,
          layoutBuilder: (current, previous) =>
              Stack(alignment: Alignment.center, children: [
                for (final old in previous)
                  IgnorePointer(child: ExcludeSemantics(child: old)),
                if (current != null) current,
              ]),
          child: child);
}

class IosDisclosure extends StatefulWidget {
  const IosDisclosure({super.key, required this.title, required this.child});
  final String title;
  final Widget child;
  @override
  State<IosDisclosure> createState() => _IosDisclosureState();
}

class _IosDisclosureState extends State<IosDisclosure> {
  bool open = false;
  @override
  Widget build(BuildContext context) {
    final content = open
        ? Padding(
            padding: const EdgeInsets.fromLTRB(16, 0, 16, 16),
            child: widget.child)
        : const SizedBox.shrink();
    return Column(children: [
      Semantics(
          expanded: open,
          child: IosRow(
              title: widget.title,
              trailingIcon: open
                  ? CupertinoIcons.chevron_up
                  : CupertinoIcons.chevron_down,
              onTap: () => setState(() => open = !open))),
      if (IosMotion.reduced(context))
        content
      else
        AnimatedSize(
            duration: IosMotion.standard,
            curve: IosMotion.curve,
            alignment: Alignment.topCenter,
            child: content),
    ]);
  }
}

/// A custom translucent-look surface; it is not Apple's native Liquid Glass.
/// Opaque by default until the host provides its actual Reduce Transparency state.
class IosControlSurface extends StatelessWidget {
  const IosControlSurface(
      {super.key, required this.child, this.reduceTransparency = true});
  final Widget child;
  final bool reduceTransparency;
  @override
  Widget build(BuildContext context) {
    final base = IosTokens.surface(context);
    final opaque = reduceTransparency ||
        (MediaQuery.maybeOf(context)?.highContrast ?? false);
    return DecoratedBox(
        decoration: BoxDecoration(
            color: opaque ? base : base.withValues(alpha: .94),
            borderRadius: BorderRadius.circular(24),
            border: Border.all(
                color: CupertinoDynamicColor.resolve(
                    CupertinoColors.separator, context))),
        child: Padding(padding: const EdgeInsets.all(8), child: child));
  }
}

Future<T?> showIosActionSheet<T>(BuildContext context,
        {required String title,
        required Map<T, String> actions,
        String cancelLabel = 'Cancel'}) =>
    showCupertinoModalPopup<T>(
        context: context,
        semanticsDismissible: true,
        builder: (ctx) => CupertinoActionSheet(
            title: Text(title),
            actions: [
              for (final entry in actions.entries)
                CupertinoActionSheetAction(
                    onPressed: () => Navigator.pop(ctx, entry.key),
                    child: Text(entry.value))
            ],
            cancelButton: CupertinoActionSheetAction(
                onPressed: () => Navigator.pop(ctx),
                child: Text(cancelLabel))));
