import 'package:flutter/cupertino.dart';
import 'package:ios_design_kit/flow_lab.dart';

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  runApp(FlowLabApp(catalog: await FlowLabApp.load()));
}
