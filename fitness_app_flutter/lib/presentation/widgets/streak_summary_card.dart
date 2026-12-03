/// Split "BEST STREAK / CURRENT STREAK" hero card with the 7-day status strip.
/// Mirrors the `streakSplitCard` block of `mobile/app/(tabs)/index.tsx`.
library;

import 'package:flutter/material.dart';

import '../../core/constants/design_tokens.dart';
import '../../core/utils/date_utils.dart';

/// Activity status for a single calendar day.
enum DayStatus { workout, rest, none }

class StreakSummaryCard extends StatelessWidget {
  const StreakSummaryCard({
    required this.currentStreak,
    required this.longestStreak,
    required this.activityByDate,
    super.key,
  });

  final int currentStreak;
  final int longestStreak;
  final Map<String, DayStatus> activityByDate;

  static const List<String> _dayLabels = <String>[
    'M',
    'T',
    'W',
    'T',
    'F',
    'S',
    'S',
  ];

  @override
  Widget build(BuildContext context) {
    final String todayStr = today();
    final List<String> last7Days = <String>[
      for (int i = 6; i >= 0; i--) subDays(todayStr, i),
    ];

    int weeklyWorkouts = 0;
    int weeklyRestDays = 0;
    for (final String date in last7Days) {
      final DayStatus status = activityByDate[date] ?? DayStatus.none;
      if (status == DayStatus.workout) weeklyWorkouts++;
      if (status == DayStatus.rest) weeklyRestDays++;
    }

    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 16),
      decoration: AppDecor.card(),
      child: IntrinsicHeight(
        child: Row(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: <Widget>[
            // --- Best streak hero ------------------------------------------------
            Expanded(
              child: Container(
                padding: const EdgeInsets.all(12),
                decoration: BoxDecoration(
                  color: AppColors.amberSurface,
                  borderRadius: BorderRadius.circular(AppRadius.xl),
                ),
                child: Column(
                  mainAxisSize: MainAxisSize.min,
                  children: <Widget>[
                    Container(
                      width: 56,
                      height: 56,
                      decoration: BoxDecoration(
                        color: AppColors.amberTint,
                        shape: BoxShape.circle,
                        border: Border.all(
                            color: AppColors.amberBorder, width: 1.5),
                      ),
                      child: const Icon(
                        Icons.local_fire_department,
                        size: 28,
                        color: AppColors.amber,
                      ),
                    ),
                    const SizedBox(height: 8),
                    Text(
                      '$longestStreak',
                      style: const TextStyle(
                        fontSize: 38,
                        fontWeight: FontWeight.w800,
                        height: 1.1,
                        color: AppColors.textPrimary,
                        fontFeatures: <FontFeature>[
                          FontFeature.tabularFigures()
                        ],
                      ),
                    ),
                    const SizedBox(height: 2),
                    const Text('BEST STREAK', style: AppText.labelUppercase),
                    const SizedBox(height: 4),
                    const Text(
                      'ALL-TIME',
                      style: TextStyle(
                        fontSize: 9,
                        fontWeight: FontWeight.w600,
                        letterSpacing: 0.5,
                        color: AppColors.textFaint,
                      ),
                    ),
                  ],
                ),
              ),
            ),
            const SizedBox(width: 12),
            // --- Current streak + weekly recap + strip ---------------------------
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                mainAxisAlignment: MainAxisAlignment.center,
                children: <Widget>[
                  Text(
                    '$currentStreak',
                    style: const TextStyle(
                      fontSize: 26,
                      fontWeight: FontWeight.w800,
                      height: 1.15,
                      color: AppColors.textPrimary,
                      fontFeatures: <FontFeature>[FontFeature.tabularFigures()],
                    ),
                  ),
                  const Text('CURRENT STREAK', style: AppText.labelUppercase),
                  const SizedBox(height: 2),
                  Text(
                    currentStreak == 1 ? 'day' : 'days',
                    style: const TextStyle(
                      fontSize: 10,
                      fontWeight: FontWeight.w500,
                      color: AppColors.textMuted,
                    ),
                  ),
                  const SizedBox(height: 6),
                  Text(
                    '$weeklyWorkouts ${weeklyWorkouts == 1 ? 'workout' : 'workouts'} · $weeklyRestDays rest',
                    style: const TextStyle(
                      fontSize: 11,
                      fontWeight: FontWeight.w500,
                      color: AppColors.textMuted,
                    ),
                  ),
                  const SizedBox(height: 8),
                  Row(
                    mainAxisSize: MainAxisSize.min,
                    children:
                        List<Widget>.generate(last7Days.length, (int index) {
                      final String date = last7Days[index];
                      final DayStatus status =
                          activityByDate[date] ?? DayStatus.none;
                      return Padding(
                        padding: EdgeInsets.only(right: index == 6 ? 0 : 4),
                        child: _DayBadge(
                          status: status,
                          isToday: date == todayStr,
                          label: _dayLabels[DateTime.parse(date).weekday - 1],
                        ),
                      );
                    }),
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }
}

class _DayBadge extends StatelessWidget {
  const _DayBadge({
    required this.status,
    required this.isToday,
    required this.label,
  });

  final DayStatus status;
  final bool isToday;
  final String label;

  @override
  Widget build(BuildContext context) {
    late final Color background;
    late final Color border;
    late final Color iconColor;
    late final IconData icon;

    switch (status) {
      case DayStatus.workout:
        background = AppColors.flameTint;
        border = AppColors.amberBorder;
        iconColor = AppColors.workoutDone;
        icon = Icons.local_fire_department;
      case DayStatus.rest:
        background = AppColors.restDayTint;
        border = AppColors.restDay;
        iconColor = AppColors.restDay;
        icon = Icons.shield_outlined;
      case DayStatus.none:
        background = AppColors.trackEmpty;
        border = AppColors.trackEmpty;
        iconColor = AppColors.textMuted;
        icon = Icons.circle_outlined;
    }

    return Column(
      mainAxisSize: MainAxisSize.min,
      children: <Widget>[
        Container(
          width: 20,
          height: 20,
          decoration: BoxDecoration(
            color: background,
            shape: BoxShape.circle,
            border: Border.all(
              color: border,
              width: isToday ? 2 : 1,
            ),
          ),
          child: Icon(icon, size: 10, color: iconColor),
        ),
        const SizedBox(height: 2),
        Text(
          label,
          style: const TextStyle(
            fontSize: 9,
            fontWeight: FontWeight.w600,
            color: AppColors.textMuted,
            height: 1.1,
          ),
        ),
      ],
    );
  }
}
