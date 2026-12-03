/// Fire-led streak hero: the current streak owns the screen, the all-time
/// record sits beside it and the last seven days close the panel.
/// Mirrors `mobile/src/design/StreakHero.tsx`.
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
    this.expanded = false,
    super.key,
  });

  final int currentStreak;
  final int longestStreak;
  final Map<String, DayStatus> activityByDate;
  final bool expanded;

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

    return LayoutBuilder(
      builder: (BuildContext context, BoxConstraints constraints) {
        final bool compact = constraints.maxWidth < 360;
        return Container(
          padding: EdgeInsets.all(expanded ? AppSpacing.lg : AppSpacing.md),
          decoration: AppDecor.card(),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: <Widget>[
              Row(
                children: <Widget>[
                  Icon(
                    Icons.local_fire_department,
                    size: expanded ? 76 : (compact ? 48 : 58),
                    color: AppColors.amber,
                  ),
                  const SizedBox(width: AppSpacing.sm),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      mainAxisSize: MainAxisSize.min,
                      children: <Widget>[
                        Text(
                          '$currentStreak',
                          style: AppText.hero.copyWith(
                            fontSize: expanded
                                ? 88
                                : compact
                                    ? 52
                                    : 64,
                            height: 0.95,
                          ),
                        ),
                        Text(
                          'CURRENT STREAK',
                          style: AppText.labelUppercase.copyWith(
                            color: AppColors.amber,
                            fontWeight: FontWeight.w700,
                          ),
                        ),
                        const SizedBox(height: 2),
                        Text(
                          currentStreak == 1 ? 'day in motion' : 'days in motion',
                          style: AppText.bodySmall,
                        ),
                      ],
                    ),
                  ),
                  Container(
                    padding: const EdgeInsets.only(left: AppSpacing.md),
                    decoration: const BoxDecoration(
                      border: Border(
                        left: BorderSide(color: AppColors.gridLine),
                      ),
                    ),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.end,
                      mainAxisSize: MainAxisSize.min,
                      children: <Widget>[
                        const Text('BEST EVER', style: AppText.labelUppercase),
                        const SizedBox(height: 2),
                        Row(
                          crossAxisAlignment: CrossAxisAlignment.baseline,
                          textBaseline: TextBaseline.alphabetic,
                          children: <Widget>[
                            Text(
                              '$longestStreak',
                              style: AppText.display.copyWith(
                                fontSize: expanded ? 40 : 32,
                              ),
                            ),
                            const SizedBox(width: 4),
                            Text(
                              longestStreak == 1 ? 'day' : 'days',
                              style: AppText.bodySmall.copyWith(
                                fontWeight: FontWeight.w600,
                              ),
                            ),
                          ],
                        ),
                        const Text('all-time record', style: AppText.caption),
                      ],
                    ),
                  ),
                ],
              ),
              const SizedBox(height: AppSpacing.md),
              Container(
                padding: const EdgeInsets.only(top: AppSpacing.md),
                decoration: const BoxDecoration(
                  border: Border(top: BorderSide(color: AppColors.gridLine)),
                ),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: <Widget>[
                    Row(
                      children: <Widget>[
                        const Expanded(
                          child: Text(
                            'LAST 7 DAYS',
                            style: AppText.labelUppercase,
                          ),
                        ),
                        Text(
                          '$weeklyWorkouts ${weeklyWorkouts == 1 ? 'workout' : 'workouts'} · $weeklyRestDays rest',
                          style: AppText.bodySmall.copyWith(fontSize: 12),
                        ),
                      ],
                    ),
                    const SizedBox(height: AppSpacing.sm),
                    Row(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: <Widget>[
                        for (int index = 0; index < last7Days.length; index++)
                          Expanded(
                            child: Padding(
                              padding: EdgeInsets.only(
                                right: index == last7Days.length - 1 ? 0 : 4,
                              ),
                              child: _DayBadge(
                                status: activityByDate[last7Days[index]] ??
                                    DayStatus.none,
                                isToday: last7Days[index] == todayStr,
                                label: _dayLabels[
                                    DateTime.parse(last7Days[index]).weekday -
                                        1],
                              ),
                            ),
                          ),
                      ],
                    ),
                  ],
                ),
              ),
            ],
          ),
        );
      },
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
        background = AppColors.workoutTint;
        border = AppColors.workoutDone;
        iconColor = AppColors.workoutDone;
        icon = Icons.local_fire_department;
      case DayStatus.rest:
        background = AppColors.restDayTint;
        border = AppColors.restDay;
        iconColor = AppColors.restDay;
        icon = Icons.shield_outlined;
      case DayStatus.none:
        background = AppColors.canvas;
        border = AppColors.border;
        iconColor = AppColors.textMuted;
        icon = Icons.remove;
    }

    return Column(
      mainAxisSize: MainAxisSize.min,
      children: <Widget>[
        Container(
          width: 32,
          height: 32,
          decoration: BoxDecoration(
            color: background,
            borderRadius: BorderRadius.circular(AppRadius.md),
            border: Border.all(
              color: isToday ? AppColors.textPrimary : border,
              width: isToday ? 2 : 1,
            ),
          ),
          child: Icon(icon, size: 16, color: iconColor),
        ),
        const SizedBox(height: 4),
        Text(
          label,
          style: TextStyle(
            fontSize: 10,
            fontWeight: FontWeight.w600,
            color: isToday ? AppColors.textPrimary : AppColors.textMuted,
            height: 1.1,
          ),
        ),
      ],
    );
  }
}
