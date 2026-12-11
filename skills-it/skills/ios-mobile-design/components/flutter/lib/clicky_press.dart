import 'package:flutter/gestures.dart';
import 'package:flutter/widgets.dart';

/// Paint-only press feedback. The child owns gestures, keyboard, semantics,
/// focus and activation. No extra tap recognizer, haptic or sound.
class ClickyPress extends StatefulWidget {
  const ClickyPress(
      {super.key,
      required this.child,
      this.enabled = true,
      this.pressedScale = .96});
  final Widget child;
  final bool enabled;
  final double pressedScale;

  @override
  State<ClickyPress> createState() => _ClickyPressState();
}

class _ClickyPressState extends State<ClickyPress> {
  int? pointer;
  Offset? origin;
  bool pressed = false;

  void reset() {
    pointer = null;
    origin = null;
    if (pressed) setState(() => pressed = false);
  }

  @override
  void didUpdateWidget(covariant ClickyPress oldWidget) {
    super.didUpdateWidget(oldWidget);
    if (!widget.enabled && oldWidget.enabled) {
      pointer = null;
      origin = null;
      pressed = false;
    }
  }

  @override
  Widget build(BuildContext context) {
    final reduced = MediaQuery.maybeOf(context)?.disableAnimations ?? false;
    return Listener(
      onPointerDown: (event) {
        if (!widget.enabled ||
            pointer != null ||
            event.buttons != kPrimaryButton) return;
        pointer = event.pointer;
        origin = event.localPosition;
        setState(() => pressed = true);
      },
      onPointerMove: (event) {
        if (event.pointer != pointer) return;
        final box = context.findRenderObject() as RenderBox?;
        final outside = box == null ||
            !(Offset.zero & box.size).contains(event.localPosition);
        if (outside || (event.localPosition - origin!).distance > kTouchSlop)
          reset();
      },
      onPointerUp: (event) {
        if (event.pointer == pointer) reset();
      },
      onPointerCancel: (event) {
        if (event.pointer == pointer) reset();
      },
      child: TweenAnimationBuilder<double>(
        tween: Tween(
            end: reduced || !widget.enabled || !pressed
                ? 1
                : widget.pressedScale),
        duration: reduced || !widget.enabled || pressed
            ? Duration.zero
            : const Duration(milliseconds: 130),
        curve: Curves.easeOutCubic,
        child: widget.child,
        builder: (context, scale, child) => Transform.scale(
            scale: scale, transformHitTests: false, child: child),
      ),
    );
  }
}
