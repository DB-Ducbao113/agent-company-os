import 'package:flutter/foundation.dart';
import 'package:flutter/widgets.dart';
import 'package:ios_design_kit/dual_platform_shell.dart';
import 'package:ios_design_kit/dual_platform_tokens.dart';

void main() {
  WidgetsFlutterBinding.ensureInitialized();
  final platform = switch (defaultTargetPlatform) {
    TargetPlatform.iOS => KitPlatform.ios,
    TargetPlatform.android => KitPlatform.android,
    _ => throw UnsupportedError('This demo targets iOS and Android.'),
  };
  runApp(DualPlatformDemo(platform: platform, state: SharedActivityState()));
}
