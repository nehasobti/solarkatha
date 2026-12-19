import 'package:flutter_test/flutter_test.dart';
import 'package:solarkatha/features/admin/presentation/notifications_screen.dart';
import 'package:solarkatha/features/projects/domain/project.dart';
import 'package:solarkatha/l10n/gen/app_localizations_en.dart';

void main() {
  test('demo request notification shows who to call', () {
    const n = AppNotification(
      id: '1',
      kind: 'demo_request',
      data: {
        'name': 'Asha',
        'company': 'Verma Solar',
        'city': 'Kanpur',
        'phone': '9876543210',
      },
    );
    expect(
      notificationText(AppLocalizationsEn(), n, 'en'),
      'New demo request: Asha, Verma Solar, Kanpur, 9876543210',
    );
  });
}
