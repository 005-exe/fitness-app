/// Profile tab — currently just the schedule reset card, mirroring
/// `mobile/app/(tabs)/profile.tsx`.
library;

import 'package:flutter/material.dart';

import '../../../core/constants/design_tokens.dart';
import '../../widgets/app_card.dart';
import '../../widgets/controls.dart';
import '../../widgets/page_scaffold.dart';
import '../../widgets/sheet.dart';

class ProfileScreen extends StatelessWidget {
  const ProfileScreen({super.key});

  @override
  Widget build(BuildContext context) => PageScaffold(
        title: 'Profile',
        child: Align(
          alignment: Alignment.topLeft,
          child: ConstrainedBox(
            constraints: const BoxConstraints(maxWidth: 720),
            child: Padding(
              padding: const EdgeInsets.symmetric(horizontal: 16),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: <Widget>[
                  const Text('Schedule', style: AppText.sectionTitle),
                  const SizedBox(height: 12),
                  AppCard(
                    padding: const EdgeInsets.all(16),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.stretch,
                      children: <Widget>[
                        const Text(
                          'Restore the premade 7-day schedule (Push / Legs / Pull + 4 Rest Days). '
                          "This removes any custom days you've added.",
                          style: TextStyle(
                            fontSize: 14,
                            height: 1.4,
                            color: AppColors.textSecondary,
                          ),
                        ),
                        const SizedBox(height: 16),
                        PrimaryButton(
                          label: 'Reset Schedule to Default',
                          onPressed: () => _confirmReset(context),
                        ),
                      ],
                    ),
                  ),
                ],
              ),
            ),
          ),
        ),
      );

  Future<void> _confirmReset(BuildContext context) async {
    final bool confirmed = await confirmDialog(
      context,
      title: 'Reset Schedule to Default?',
      message: 'This will replace your current 7-day schedule with the premade '
          'Push/Legs/Pull + 4 Rest Days. Your custom days will be lost.',
      confirmLabel: 'Reset',
    );
    if (!confirmed || !context.mounted) return;

    await infoDialog(
      context,
      title: 'Reset Instructions',
      message: 'Go to the Workouts tab → tap the pencil icon (header) → tap '
          '"Reset to Default" to restore the premade schedule.',
    );
  }
}
