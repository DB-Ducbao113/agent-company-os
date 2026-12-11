import 'package:flutter/cupertino.dart';
import 'package:flutter/material.dart';
import 'dual_platform_tokens.dart';
import 'clicky_press.dart';

/// A sample presentation contract. Production keeps its existing Riverpod
/// providers, workout engine, subscriptions, database and repositories.
class SharedActivityState extends ChangeNotifier {
  bool _recording = false;
  int _starts = 0;
  bool get recording => _recording;
  int get starts => _starts;
  double get distanceKm => 24.8;

  void start() {
    if (_recording) return;
    _recording = true;
    _starts++;
    notifyListeners();
  }

  void pause() {
    if (!_recording) return;
    _recording = false;
    notifyListeners();
  }
}

/// Select exactly one presentation shell at the composition boundary.
/// The caller owns the lifetime of the shared state and services.
class PlatformShell extends StatelessWidget {
  const PlatformShell({
    super.key,
    required this.platform,
    required this.iosBuilder,
    required this.androidBuilder,
  });
  final KitPlatform platform;
  final WidgetBuilder iosBuilder, androidBuilder;

  @override
  Widget build(BuildContext context) => switch (platform) {
        KitPlatform.ios => iosBuilder(context),
        KitPlatform.android => androidBuilder(context),
      };
}

class DualPlatformDemo extends StatelessWidget {
  const DualPlatformDemo({
    super.key,
    required this.platform,
    required this.state,
    this.brightness,
  });
  final KitPlatform platform;
  final SharedActivityState state;
  final Brightness? brightness;

  @override
  Widget build(BuildContext context) {
    final appearance = brightness ??
        MediaQuery.maybePlatformBrightnessOf(context) ??
        WidgetsBinding.instance.platformDispatcher.platformBrightness;
    return PlatformShell(
      platform: platform,
      iosBuilder: (_) => IosActivityShell(
        state: state,
        brightness: appearance,
      ),
      androidBuilder: (_) => AndroidActivityShell(
        state: state,
        brightness: appearance,
      ),
    );
  }
}

/// State variants match the portable design contract. The parent owns the
/// async operation and supplies busy/disabled state.
class KitAction extends StatelessWidget {
  const KitAction(
      {super.key,
      required this.platform,
      required this.tokens,
      required this.label,
      required this.onPressed,
      this.busy = false,
      this.busyLabel = 'Saving…'});
  final KitPlatform platform;
  final KitTokens tokens;
  final String label, busyLabel;
  final VoidCallback? onPressed;
  final bool busy;
  @override
  Widget build(BuildContext context) {
    final action = busy ? null : onPressed;
    final title = Text(busy ? busyLabel : label,
        style: TextStyle(
            fontSize: tokens.label,
            color: action == null ? tokens.onDisabled : tokens.onPrimary));
    final child = Semantics(liveRegion: busy, child: title);
    return ClickyPress(
        enabled: action != null,
        pressedScale: platform == KitPlatform.ios ? .96 : .97,
        child: switch (platform) {
          KitPlatform.ios => CupertinoButton(
              color: tokens.primary,
              disabledColor: tokens.disabled,
              foregroundColor: tokens.onPrimary,
              borderRadius: BorderRadius.circular(tokens.buttonRadius),
              minimumSize: Size(tokens.touch, tokens.touch),
              onPressed: action,
              child: child),
          KitPlatform.android => FilledButton(
              style: FilledButton.styleFrom(
                  backgroundColor: tokens.primary,
                  foregroundColor: tokens.onPrimary,
                  disabledBackgroundColor: tokens.disabled,
                  disabledForegroundColor: tokens.onDisabled,
                  minimumSize: Size(tokens.touch, tokens.touch),
                  shape: RoundedRectangleBorder(
                      borderRadius:
                          BorderRadius.circular(tokens.buttonRadius))),
              onPressed: action,
              child: child),
        });
  }
}

class KitMetric extends StatelessWidget {
  const KitMetric(
      {super.key,
      required this.tokens,
      required this.label,
      required this.value,
      this.emptyLabel = 'No data'});
  final KitTokens tokens;
  final String label, emptyLabel;
  final String? value;
  @override
  Widget build(BuildContext context) => Semantics(
      label: '$label ${value ?? emptyLabel}',
      excludeSemantics: true,
      child: Container(
          padding: EdgeInsets.all(tokens.inset),
          decoration: BoxDecoration(
              color: tokens.surface,
              borderRadius: BorderRadius.circular(tokens.cardRadius)),
          child:
              Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
            Text(label,
                style:
                    TextStyle(fontSize: tokens.label, color: tokens.secondary)),
            SizedBox(height: tokens.gap),
            Text(value ?? '—',
                style: TextStyle(
                    fontSize: tokens.metric,
                    fontWeight: FontWeight.bold,
                    color: tokens.text)),
          ])));
}

class ActivityContent extends StatelessWidget {
  const ActivityContent({
    super.key,
    required this.state,
    required this.tokens,
    required this.ios,
  });
  final SharedActivityState state;
  final KitTokens tokens;
  final bool ios;

  @override
  Widget build(BuildContext context) => ListView(
        padding: EdgeInsets.all(tokens.inset),
        children: [
          Text('Your activity',
              style: TextStyle(
                  fontSize: tokens.title,
                  fontWeight: FontWeight.bold,
                  color: tokens.text)),
          SizedBox(height: tokens.gap),
          ListenableBuilder(
              listenable: state,
              builder: (_, __) => KitMetric(
                  key: const ValueKey('shared-metric'),
                  tokens: tokens,
                  label: 'Distance',
                  value: '${state.distanceKm.toStringAsFixed(1)} km')),
          SizedBox(height: tokens.gap),
          ListenableBuilder(
            listenable: state,
            builder: (context, _) {
              final label = state.recording ? 'Pause workout' : 'Start workout';
              final action = state.recording ? state.pause : state.start;
              return KitAction(
                  platform: ios ? KitPlatform.ios : KitPlatform.android,
                  tokens: tokens,
                  label: label,
                  onPressed: action);
            },
          ),
        ],
      );
}

const _labels = ['Home', 'History', 'Profile'];

class IosActivityShell extends StatefulWidget {
  const IosActivityShell(
      {super.key, required this.state, required this.brightness});
  final SharedActivityState state;
  final Brightness brightness;
  @override
  State<IosActivityShell> createState() => _IosActivityShellState();
}

class _IosActivityShellState extends State<IosActivityShell> {
  int index = 0;
  @override
  Widget build(BuildContext context) {
    final t = KitTokens.resolve(KitPlatform.ios, widget.brightness);
    return CupertinoApp(
      key: const ValueKey('ios-shell'),
      debugShowCheckedModeBanner: false,
      theme: CupertinoThemeData(
        brightness: widget.brightness,
        primaryColor: t.primary,
        primaryContrastingColor: t.onPrimary,
        scaffoldBackgroundColor: t.background,
        barBackgroundColor: t.surface,
      ),
      home: CupertinoPageScaffold(
        backgroundColor: t.background,
        navigationBar: CupertinoNavigationBar(
            backgroundColor: t.surface, middle: Text(_labels[index])),
        child: SafeArea(
            child: Column(children: [
          Expanded(
              child: index == 0
                  ? ActivityContent(state: widget.state, tokens: t, ios: true)
                  : Center(
                      child: Text(_labels[index],
                          style: TextStyle(color: t.text)))),
          CupertinoTabBar(
            currentIndex: index,
            activeColor: t.primary,
            inactiveColor: t.secondary,
            backgroundColor: t.surface,
            onTap: (next) => setState(() => index = next),
            items: const [
              BottomNavigationBarItem(
                  icon: Icon(CupertinoIcons.house), label: 'Home'),
              BottomNavigationBarItem(
                  icon: Icon(CupertinoIcons.clock), label: 'History'),
              BottomNavigationBarItem(
                  icon: Icon(CupertinoIcons.person), label: 'Profile'),
            ],
          ),
        ])),
      ),
    );
  }
}

class AndroidActivityShell extends StatefulWidget {
  const AndroidActivityShell(
      {super.key, required this.state, required this.brightness});
  final SharedActivityState state;
  final Brightness brightness;
  @override
  State<AndroidActivityShell> createState() => _AndroidActivityShellState();
}

class _AndroidActivityShellState extends State<AndroidActivityShell> {
  int index = 0;
  @override
  Widget build(BuildContext context) {
    final t = KitTokens.resolve(KitPlatform.android, widget.brightness);
    final colors = ColorScheme.fromSeed(
            seedColor: t.primary, brightness: widget.brightness)
        .copyWith(
            primary: t.primary,
            onPrimary: t.onPrimary,
            surface: t.surface,
            onSurface: t.text,
            onSurfaceVariant: t.secondary);
    return MaterialApp(
      key: const ValueKey('android-shell'),
      debugShowCheckedModeBanner: false,
      theme: ThemeData(
          useMaterial3: true,
          brightness: widget.brightness,
          colorScheme: colors,
          scaffoldBackgroundColor: t.background),
      home: Scaffold(
        appBar:
            AppBar(title: Text(_labels[index]), backgroundColor: t.background),
        body: SafeArea(
            child: index == 0
                ? ActivityContent(state: widget.state, tokens: t, ios: false)
                : Center(child: Text(_labels[index]))),
        bottomNavigationBar: NavigationBar(
          selectedIndex: index,
          backgroundColor: t.surface,
          onDestinationSelected: (next) => setState(() => index = next),
          destinations: const [
            NavigationDestination(
                icon: Icon(Icons.home_outlined), label: 'Home'),
            NavigationDestination(icon: Icon(Icons.history), label: 'History'),
            NavigationDestination(
                icon: Icon(Icons.person_outline), label: 'Profile'),
          ],
        ),
      ),
    );
  }
}
