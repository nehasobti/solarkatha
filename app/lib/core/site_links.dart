import 'package:flutter/foundation.dart';
import 'package:flutter/widgets.dart';
import 'package:url_launcher/url_launcher.dart';

/// Static public pages served next to the web app (see `scripts/site`).
enum SitePage {
  installers('installers'),
  privacy('privacy');

  const SitePage(this.path);
  final String path;

  Uri uri({required String languageCode, required Uri base}) =>
      base.resolve('${languageCode == 'hi' ? '/hi' : ''}/$path');

  /// Opens the page in the current language: same tab on the web, the browser
  /// in the Android app.
  Future<void> open(BuildContext context) => launchUrl(
    uri(
      languageCode: Localizations.localeOf(context).languageCode,
      base: kIsWeb ? Uri.base : Uri.parse('https://www.solarkatha.in'),
    ),
    mode: LaunchMode.externalApplication,
    webOnlyWindowName: '_self',
  );
}
