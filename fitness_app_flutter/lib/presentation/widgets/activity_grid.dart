/// 30-day contribution grid with legend. The grid reflows from 5 wide cells
/// on narrow phones to 10 on desktop and expands to fill the panel.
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
        const Text('Last 30 days', style: AppText.sectionTitle),
        const SizedBox(height: 4),
        const Text(
          'Workouts and recovery both keep your streak alive',
          style: AppText.caption,
        ),
        const SizedBox(height: 10),
        const Wrap(
          spacing: AppSpacing.md,
          runSpacing: AppSpacing.sm,
          children: <Widget>[
            _LegendItem(color: AppColors.workoutDone, label: 'Workout'),
            _LegendItem(color: AppColors.restDay, label: 'Rest day'),
            _LegendItem(color: AppColors.gridLine, label: 'No activity'),
          ],
        ),
        const SizedBox(height: 12),
        LayoutBuilder(
          builder: (BuildContext context, BoxConstraints constraints) {
            final int columns;
            if (constraints.maxWidth >= 720) {
              columns = 10;
            } else if (constraints.maxWidth < 320) {
              columns = 5;
            } else {
              columns = 6;
            }
            final int rows = (days.length / columns).ceil();

            return Container(
              padding: const EdgeInsets.all(12),
              decoration: AppDecor.card(color: AppColors.surface),
              child: Column(
                children: <Widget>[
                  for (int row = 0; row < rows; row++) ...<Widget>[
                    if (row > 0) const SizedBox(height: 6),
                    Row(
                      children: <Widget>[
                        for (int col = 0; col < columns; col++) ...<Widget>[
                          if (col > 0) const SizedBox(width: 6),
                          Expanded(
                            child: Builder(
                              builder: (BuildContext cellContext) {
                                final int index = row * columns + col;
                                if (index >= days.length) {
                                  return const AspectRatio(
                                    aspectRatio: 1,
                                    child: SizedBox.shrink(),
                                  );
                                }
                                final String date = days[index];
                                return _GridCell(
                                  date: date,
                                  status: activityByDate[date] ??
                                      DayStatus.none,
                                  isToday: date == todayStr,
                                );
                              },
                            ),
                          ),
                        ],
                      ],
                    ),
                  ],
                ],
              ),
            );
          },
        ),
      ],
    );
  }
}

class _GridCell extends StatelessWidget {
  const _GridCell({
    required this.date,
    required this.status,
    required this.isToday,
  });

  final String date;
  final DayStatus status;
  final bool isToday;

  @override
  Widget build(BuildContext context) {
    late final Color background;
    late final Color foreground;
    late final String label;

    switch (status) {
      case DayStatus.workout:
        background = AppColors.workoutDone;
        foreground = AppColors.textOnDark;
        label = 'Workout completed';
      case DayStatus.rest:
        background = AppColors.restDay;
        foreground = AppColors.textOnDark;
        label = 'Rest day';
      case DayStatus.none:
        background = AppColors.canvas;
        foreground = AppColors.textSecondary;
        label = 'No activity';
    }

    return Tooltip(
      message: '${DateFormat('MMMM d').format(DateTime.parse(date))} · $label',
      waitDuration: const Duration(milliseconds: 400),
      child: AspectRatio(
        aspectRatio: 1,
        child: Material(
          color: background,
          borderRadius: BorderRadius.circular(AppRadius.sm),
          child: InkWell(
            onTap: () => _showCellDialog(context, label),
            onLongPress: () => _showCellDialog(context, label),
            borderRadius: BorderRadius.circular(AppRadius.sm),
            hoverColor: AppColors.textPrimary.withValues(alpha: 0.08),
            child: Container(
              decoration: BoxDecoration(
                borderRadius: BorderRadius.circular(AppRadius.sm),
                border: Border.all(
                  color: isToday ? AppColors.textPrimary : AppColors.border,
                  width: isToday ? 2 : 1,
                ),
              ),
              alignment: Alignment.center,
              child: Text(
                DateFormat('d').format(DateTime.parse(date)),
                style: TextStyle(
                  fontSize: 11,
                  fontWeight: FontWeight.w600,
                  color: foreground,
                  fontFeatures: const <FontFeature>[
                    FontFeature.tabularFigures(),
                  ],
                ),
              ),
            ),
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
          side: const BorderSide(color: AppColors.border),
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
              borderRadius: BorderRadius.circular(3),
            ),
          ),
          const SizedBox(width: 8),
          Text(label, style: AppText.labelUppercase),
        ],
      );
}
