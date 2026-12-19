import 'package:flutter_test/flutter_test.dart';
import 'package:solarkatha/core/site_links.dart';

void main() {
  test('public pages open in the current language', () {
    final base = Uri.parse('https://www.solarkatha.in/login');
    expect(
      SitePage.privacy.uri(languageCode: 'en', base: base).toString(),
      'https://www.solarkatha.in/privacy',
    );
    expect(
      SitePage.installers.uri(languageCode: 'hi', base: base).toString(),
      'https://www.solarkatha.in/hi/installers',
    );
  });
}
