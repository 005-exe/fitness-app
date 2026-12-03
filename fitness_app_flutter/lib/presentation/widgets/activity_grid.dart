/// 30-day contribution grid with legend, mirroring the dashboard's
/// `Last 30 Days` section.
library;

import 'package:flutter/material.dart';
import 'package:intl/intl.dart';

import '../../core/constants/design_tokens.dart';
import '../../core/utils/date_utils.dart';
import 'streak_summary_card.dart' show DayStatus;

class ActivityGrid extends StatelessWidget {
  const ActivityGrid({
    required this.activityByDate,
    super.key,
  });

  final Map<String, DayStatus> activityByDate;

  @override
  Widget build(BuildContext context) {
    final String todayStr = today();
    final List<String> days = <String>[
      for (int i = 29; i >= 0; i--) subDays(todayStr, i),
    ];

    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: <Widget>[
        const Text('Last 30 Days', style: AppText.sectionTitle),
        const SizedBox(height: 4),
        const Text(
          "Rest days don't break your streak",
          style: TextStyle(fontSize: 12, color: AppColors.textMuted),
        ),
        const SizedBox(height: 10),
        const Row(
          mainAxisAlignment: MainAxisAlignment.spaceAround,
          children: <Widget>[
            _LegendItem(color: AppColors.workoutDone, label: 'Workout'),
            _LegendItem(color: AppColors.restDay, label: 'Rest Day'),
            _LegendItem(color: AppColors.trackEmpty, label: 'No Activity'),
          ],
        ),
        const SizedBox(height: 12),
        Container(
          padding: const EdgeInsets.all(12),
          decoration: BoxDecoration(
            color: AppColors.surfaceSubtle,
            borderRadius: BorderRadius.circular(AppRadius.xl),
            border: Border.all(color: AppColors.border),
            boxShadow: <BoxShadow>[
              BoxShadow(
                color: AppColors.textPrimary.withValues(alpha: 0.05),
                blurRadius: 8,
                offset: const Offset(0, 2),
              ),
            ],
          ),
          child: Column(
            children: <Widget>[
              for (int row = 0; row < 5; row++)
                Padding(
                  padding: EdgeInsets.only(bottom: row == 4 ? 0 : 8),
                  child: Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: <Widget>[
                      for (int col = 0; col < 6; col++)
                        _GridCell(
                          date: days[row * 6 + col],
                          status: activityByDate[days[row * 6 + col]] ??
                              DayStatus.none,
                        ),
                    ],
                  ),
                ),
            ],
          ),
        ),
      ],
    );
  }
}

class _GridCell extends StatelessWidget {
  const _GridCell({required this.date, required this.status});

  final String date;
  final DayStatus status;

  @override
  Widget build(BuildContext context) {
    late final Color background;
    late final Color foreground;
    late final String label;

    switch (status) {
      case DayStatus.workout:
        background = AppColors.workoutDone;
        foreground = AppColors.textOnDark;
        label = 'Workout';
      case DayStatus.rest:
        background = AppColors.restDay;
        foreground = AppColors.textOnDark;
        label = 'Rest Day';
      case DayStatus.none:
        background = AppColors.trackEmpty;
        foreground = AppColors.textPrimary;
        label = 'No activity';
    }

    return GestureDetector(
      onTap: () => _showCellDialog(context, label),
      child: Container(
        width: 44,
        height: 44,
        decoration: BoxDecoration(
          color: background,
          borderRadius: BorderRadius.circular(AppRadius.sm),
        ),
        alignment: Alignment.center,
        child: Text(
          DateFormat('d').format(DateTime.parse(date)),
          style: TextStyle(
            fontSize: 11,
            fontWeight: FontWeight.w600,
            color: foreground,
          ),
        ),
      ),
    );
  }

  void _showCellDialog(BuildContext context, String label) {
    showDialog<void>(
      context: context,
      builder: (BuildContext dialogContext) => AlertDialog(
        backgroundColor: AppColors.surface,
        surfaceTintColor: Colors.transparent,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(AppRadius.card),
        ),
        title: Text(
          DateFormat('MMMM d, yyyy').format(DateTime.parse(date)),
          style: const TextStyle(
            fontSize: 17,
            fontWeight: FontWeight.w700,
            color: AppColors.textPrimary,
          ),
        ),
        content: Text(
          label,
          style: const TextStyle(color: AppColors.textSecondary),
        ),
        actions: <Widget>[
          TextButton(
            onPressed: () => Navigator.of(dialogContext).pop(),
            child: const Text(
              'OK',
              style: TextStyle(
                fontWeight: FontWeight.w700,
                color: AppColors.textPrimary,
              ),
            ),
          ),
        ],
      ),
    );
  }
}

class _LegendItem extends StatelessWidget {
  const _LegendItem({required this.color, required this.label});

  final Color color;
  final String label;

  @override
  Widget build(BuildContext context) => Row(
        mainAxisSize: MainAxisSize.min,
        children: <Widget>[
          Container(
            width: 12,
            height: 12,
            decoration: BoxDecoration(
              color: color,
              borderRadius: BorderRadius.circular(4),
            ),
          ),
          const SizedBox(width: 8),
          Text(label, style: AppText.labelUppercase),
        ],
      );
}
