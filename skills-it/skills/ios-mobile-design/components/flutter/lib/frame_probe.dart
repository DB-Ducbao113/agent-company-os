import 'package:flutter/scheduler.dart';

/// Opt-in frame timing sampler for test/profile harnesses, not always-on UI.
/// Keep workload orchestration and external device metadata in the harness.
class FrameProbe {
  final List<FrameTiming> _frames = [];
  bool _running = false;
  late final TimingsCallback _callback = _frames.addAll;
  bool get running => _running;

  void start() {
    if (_running) throw StateError('FrameProbe already active');
    _frames.clear();
    SchedulerBinding.instance.addTimingsCallback(_callback);
    _running = true;
  }

  /// Let the harness drain delayed callbacks before calling stop.
  List<Map<String, int>> stop() {
    if (!_running) throw StateError('FrameProbe not active');
    SchedulerBinding.instance.removeTimingsCallback(_callback);
    _running = false;
    return [
      for (final f in _frames)
        {
          'build_us': f.buildDuration.inMicroseconds,
          'raster_us': f.rasterDuration.inMicroseconds,
          'total_span_us': f.totalSpan.inMicroseconds,
        },
    ];
  }

  void dispose() {
    if (_running) SchedulerBinding.instance.removeTimingsCallback(_callback);
    _running = false;
    _frames.clear();
  }
}
