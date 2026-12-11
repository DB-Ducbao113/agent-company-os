import 'dart:convert';
import 'dart:io';
import 'package:integration_test/integration_test_driver.dart';

Future<void> main() async {
  final output = Directory(
      Platform.environment['MOBILE_KIT_OUTPUT'] ?? '../runtime-output');
  await output.create(recursive: true);
  await integrationDriver(
      responseDataCallback: (data) async {
        if (data == null) throw StateError('Missing integration response');
        final images = data.remove('images') as Map<String, dynamic>? ?? {};
        for (final entry in images.entries) {
          await File('${output.path}/${entry.key}.png')
              .writeAsBytes(base64Decode(entry.value as String));
        }
        await File('${output.path}/receipt.json')
            .writeAsString(const JsonEncoder.withIndent('  ').convert(data));
      },
      writeResponseOnFailure: true);
}
