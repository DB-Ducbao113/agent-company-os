import 'package:flutter/cupertino.dart';
import 'package:flutter/physics.dart';
import 'package:flutter/services.dart';
import 'ios_design_kit.dart';

/// Original prototype constants, not measured Apple motion values.
abstract final class AdvancedMotion {
  static const spring = SpringDescription(mass: 1, stiffness: 240, damping: 26);
  static double snap(double position, double velocity) {
    if (velocity.abs() >= .8) return velocity > 0 ? 1 : 0;
    return position >= .5 ? 1 : 0;
  }
}

/// Two-position drag surface. Drag is a preview; commit occurs on release.
/// A separate button provides an alternative to dragging.
class IosSpringToggle extends StatefulWidget {
  const IosSpringToggle(
      {super.key,
      required this.selected,
      required this.onChanged,
      this.onFeedback,
      this.enabled = true});
  final bool selected, enabled;
  final ValueChanged<bool> onChanged;
  final VoidCallback? onFeedback;
  @override
  State<IosSpringToggle> createState() => _IosSpringToggleState();
}

class _IosSpringToggleState extends State<IosSpringToggle>
    with SingleTickerProviderStateMixin {
  late final AnimationController position =
      AnimationController(vsync: this, value: widget.selected ? 1 : 0);
  bool dragging = false;
  bool reduced = false;
  bool? requested;
  double releaseVelocity = 0;
  double get target => widget.selected ? 1 : 0;
  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    final next = IosMotion.reduced(context);
    if (next && !reduced && !dragging) {
      position.stop();
      position.value = target;
    }
    reduced = next;
  }

  void settle(double end, [double velocity = 0]) {
    position.stop();
    if (reduced || (position.value - end).abs() < .001) {
      position.value = end;
      return;
    }
    position.animateWith(
        SpringSimulation(AdvancedMotion.spring, position.value, end, velocity));
  }

  @override
  void didUpdateWidget(covariant IosSpringToggle old) {
    super.didUpdateWidget(old);
    if (old.selected != widget.selected || (old.enabled && !widget.enabled)) {
      dragging = false;
      final accepted =
          requested == widget.selected && old.selected != widget.selected;
      settle(target, accepted ? releaseVelocity : 0);
      if (accepted) widget.onFeedback?.call();
      requested = null;
    }
  }

  void commit(bool next, [double velocity = 0]) {
    if (!widget.enabled) return;
    dragging = false;
    if (next != widget.selected) {
      requested = next;
      releaseVelocity = velocity;
      widget.onChanged(next);
      // The parent owns selection; a rejected request must restore the preview.
      WidgetsBinding.instance.addPostFrameCallback((_) {
        if (!mounted || requested != next) return;
        requested = null;
        if (!dragging) settle(target);
      });
      WidgetsBinding.instance.ensureVisualUpdate();
    } else {
      requested = null;
      settle(target, velocity);
    }
  }

  @override
  void dispose() {
    position.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) =>
      Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
        LayoutBuilder(builder: (context, constraints) {
          final travel =
              (constraints.maxWidth - 64).clamp(1.0, double.infinity);
          return Semantics(
              label: 'Position preview',
              value: widget.selected ? 'Right' : 'Left',
              child: GestureDetector(
                key: const ValueKey('spring-track'),
                behavior: HitTestBehavior.opaque,
                onHorizontalDragStart: widget.enabled
                    ? (_) {
                        dragging = true;
                        position.stop();
                      }
                    : null,
                onHorizontalDragUpdate: widget.enabled
                    ? (d) {
                        if (dragging)
                          position.value =
                              (position.value + d.delta.dx / travel)
                                  .clamp(0.0, 1.0);
                      }
                    : null,
                onHorizontalDragEnd: widget.enabled
                    ? (d) {
                        if (!dragging) return;
                        final v = (d.primaryVelocity ?? 0) / travel;
                        commit(AdvancedMotion.snap(position.value, v) == 1,
                            v.clamp(-4.0, 4.0));
                      }
                    : null,
                onHorizontalDragCancel: widget.enabled
                    ? () {
                        dragging = false;
                        settle(target);
                      }
                    : null,
                child: Container(
                    height: 64,
                    decoration: BoxDecoration(
                        color: CupertinoDynamicColor.resolve(
                            CupertinoColors.systemFill, context),
                        borderRadius: BorderRadius.circular(32)),
                    child: AnimatedBuilder(
                        animation: position,
                        builder: (context, _) => Stack(children: [
                              Positioned(
                                  left: 8 + position.value * travel,
                                  top: 8,
                                  child: Container(
                                      key: const ValueKey('spring-thumb'),
                                      width: 48,
                                      height: 48,
                                      decoration: BoxDecoration(
                                          color: CupertinoTheme.of(context)
                                              .primaryColor,
                                          shape: BoxShape.circle))),
                            ]))),
              ));
        }),
        const SizedBox(height: 8),
        IosAction(
            label: widget.selected ? 'Move left' : 'Move right',
            onPressed: widget.enabled ? () => commit(!widget.selected) : null,
            primary: false),
      ]);
}

/// Explicitly opt in; physical haptic perception is not a simulator assertion.
Future<void> iosSelectionFeedback({required bool enabled}) async {
  if (enabled) await HapticFeedback.selectionClick();
}

/// Swipe to reveal a non-destructive secondary action. No full-swipe commit.
class IosSwipeReveal extends StatefulWidget {
  const IosSwipeReveal(
      {super.key, required this.label, required this.onAction});
  final String label;
  final VoidCallback onAction;
  @override
  State<IosSwipeReveal> createState() => _IosSwipeRevealState();
}

class _IosSwipeRevealState extends State<IosSwipeReveal> {
  bool revealed = false;
  double delta = 0;
  @override
  Widget build(BuildContext context) {
    final rtl = Directionality.of(context) == TextDirection.rtl;
    return Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
      GestureDetector(
          key: const ValueKey('swipe-row'),
          behavior: HitTestBehavior.opaque,
          onHorizontalDragStart: (_) => delta = 0,
          onHorizontalDragUpdate: (d) => delta += d.delta.dx * (rtl ? -1 : 1),
          onHorizontalDragEnd: (_) {
            if (delta.abs() > 36) setState(() => revealed = delta < 0);
            delta = 0;
          },
          onHorizontalDragCancel: () => delta = 0,
          child: Container(
              padding: const EdgeInsets.all(16),
              constraints: const BoxConstraints(minHeight: 56),
              decoration: BoxDecoration(
                  color: IosTokens.surface(context),
                  borderRadius: BorderRadius.circular(14)),
              child: Text(widget.label))),
      if (revealed)
        IosAction(
            label: 'Pin item',
            onPressed: () {
              setState(() => revealed = false);
              widget.onAction();
            }),
      IosAction(
          label: revealed ? 'Hide actions' : 'Show actions',
          primary: false,
          onPressed: () => setState(() => revealed = !revealed)),
    ]);
  }
}

/// Only geometry changes; the action stays available in both states.
class IosMorphControl extends StatelessWidget {
  const IosMorphControl(
      {super.key, required this.expanded, required this.onToggle});
  final bool expanded;
  final VoidCallback onToggle;
  @override
  Widget build(BuildContext context) => Align(
      alignment: AlignmentDirectional.centerStart,
      child: AnimatedContainer(
          key: const ValueKey('morph-surface'),
          duration: IosMotion.duration(context, IosMotion.standard),
          curve: IosMotion.curve,
          constraints:
              BoxConstraints(minWidth: expanded ? 164 : 64, minHeight: 48),
          decoration: BoxDecoration(
              color: IosTokens.surface(context),
              border: Border.all(
                  color: CupertinoDynamicColor.resolve(
                      CupertinoColors.separator, context)),
              borderRadius: BorderRadius.circular(expanded ? 16 : 28)),
          child: CupertinoButton(
              minimumSize: const Size(44, 48),
              padding: const EdgeInsets.all(12),
              onPressed: onToggle,
              foregroundColor: IosTokens.actionText(context),
              child: Text(expanded ? 'Close tools' : 'Tools'))));
}

/// Decorative scroll response only; no content hiding or layout movement.
class IosScrollAccent extends StatelessWidget {
  const IosScrollAccent({super.key, required this.offset, required this.child});
  final double offset;
  final Widget child;
  @override
  Widget build(BuildContext context) {
    final fraction =
        IosMotion.reduced(context) ? 0.0 : (offset / 160).clamp(0.0, 1.0);
    return Transform.scale(
        key: const ValueKey('scroll-accent'),
        scale: 1 - .08 * fraction,
        alignment: AlignmentDirectional.centerStart,
        child: child);
  }
}

/// Disable the shared element flight when reduced motion is requested.
class IosSharedElement extends StatelessWidget {
  const IosSharedElement({super.key, required this.tag, required this.child});
  final Object tag;
  final Widget child;
  @override
  Widget build(BuildContext context) => HeroMode(
      enabled: !IosMotion.reduced(context),
      child: Hero(tag: tag, child: child));
}
