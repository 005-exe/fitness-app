/// 30-day calendar grid showing workout/rest days.
/// Matches the React Native 30-day grid.
library;

import 'package:flutter/material.dart';
import 'package:flutter/cupertino.dart';
import 'package:intl/intl.dart';
import '../../../core/constants/design_tokens.dart';
import '../../../core/utils/date_utils.dart';

class CalendarGrid extends StatelessWidget {
  final List<String> restDays;

  const CalendarGrid({required this.restDays, super.key});

  @override
  Widget build(BuildContext context) {
    final ThemeData theme = Theme.of(context);
    final bool isDark = theme.brightness == Brightness.dark;
    final String todayStr = today();
    final DateTime todayDate = DateTime.parse(todayStr);
    final DateTime startDate = todayDate.subtract(const Duration(days: 29));

    // Build a map of date -> type for quick lookup
    final Set<String> restDaySet = restDays.toSet();

    // Generate 30 days
    final List<_CalendarDay> days = List.generate(30, (int index) {
      final DateTime date = startDate.add(Duration(days: index));
      final String dateStr = date.toIso8601String().split('T').first;
      final bool isToday = dateStr == todayStr;
      final bool isRestDay = restDaySet.contains(dateStr);
      final bool isFuture = date.isAfter(todayDate);

      return _CalendarDay(
        date: date,
        dateStr: dateStr,
        isToday: isToday,
        isRestDay: isRestDay,
        isFuture: isFuture,
        isWorkoutDay: !isRestDay && !isFuture,
      );
    });

    return Container(
      padding: const EdgeInsets.all(20),
      decoration: BoxDecoration(
        color: isDark ? const Color(0xFF1E293B) : Colors.white,
        borderRadius: BorderRadius.circular(20),
        border: Border.all(
          color: isDark ? Colors.grey.shade800 : Colors.grey.shade200,
        ),
        boxShadow: <BoxShadow>[
          BoxShadow(
            color: Colors.black.withValues(alpha: isDark ? 0.3 : 0.05),
            blurRadius: 10,
            offset: const Offset(0, 4),
          ),
        ],
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: <Widget>[
          // Header
          Row(
            children: <Widget>[
              Container(
                padding: const EdgeInsets.all(10),
                decoration: BoxDecoration(
                  color: AppColors.primary.withValues(alpha: 0.15),
                  borderRadius: BorderRadius.circular(12),
                ),
                child: const Icon(
                  CupertinoIcons.calendar,
                  color: AppColors.primary,
                  size: 24,
                ),
              ),
              const SizedBox(width: 12),
              Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: <Widget>[
                  Text(
                    '30-Day Overview',
                    style: theme.textTheme.bodySmall?.copyWith(
                      color: CupertinoColors.inactiveGray,
                    ),
                  ),
                  Text(
                    '${DateFormat.MMMM().format(startDate)} - ${DateFormat.MMMM().format(todayDate)}',
                    style: theme.textTheme.titleLarge?.copyWith(
                      fontWeight: FontWeight.bold,
                    ),
                  ),
                ],
              ),
            ],
          ),

          const SizedBox(height: 20),

          // Weekday headers
          Row(
            children: <String>['S', 'M', 'T', 'W', 'T', 'F', 'S']
                .map((String day) => Expanded(
                      child: Center(
                        child: Text(
                          day,
                          style: theme.textTheme.bodySmall?.copyWith(
                            color: CupertinoColors.inactiveGray,
                            fontWeight: FontWeight.w600,
                          ),
                        ),
                      ),
                    ))
                .toList(),
          ),

          const SizedBox(height: 12),

          // Calendar grid
          _buildCalendarGrid(days, startDate, context),

          const SizedBox(height: 16),

          // Legend
          const Row(
            mainAxisAlignment: MainAxisAlignment.center,
            children: <Widget>[
              _LegendItem(
                color: AppColors.workoutGreen,
                label: 'Workout',
              ),
              SizedBox(width: 24),
              _LegendItem(
                color: AppColors.restBlue,
                label: 'Rest',
              ),
              SizedBox(width: 24),
              _LegendItem(
                color: CupertinoColors.inactiveGray,
                label: 'Future',
              ),
            ],
          ),
        ],
      ),
    );
  }

  Widget _buildCalendarGrid(
    List<_CalendarDay> days,
    DateTime startDate,
    BuildContext context,
  ) {
    // Calculate starting offset (day of week for first day)
    final int firstWeekday = startDate.weekday % 7; // 0 = Sunday

    final List<Widget> rows = <Widget>[];
    List<Widget> currentRow = <Widget>[];

    // Add empty cells for offset
    for (int i = 0; i < firstWeekday; i++) {
      currentRow.add(const SizedBox(width: 36, height: 36));
    }

    for (int i = 0; i < days.length; i++) {
      currentRow.add(_DayCell(day: days[i]));

      if (currentRow.length == 7 || i == days.length - 1) {
        // Fill remaining cells in row
        while (currentRow.length < 7) {
          currentRow.add(const SizedBox(width: 36, height: 36));
        }

        rows.add(
          Row(
            children: currentRow.map((Widget w) => Expanded(child: w)).toList(),
          ),
        );

        if (i != days.length - 1) {
          rows.add(const SizedBox(height: 8));
        }

        currentRow = <Widget>[];
      }
    }

    return Column(children: rows);
  }
}

class _CalendarDay {
  final DateTime date;
  final String dateStr;
  final bool isToday;
  final bool isRestDay;
  final bool isFuture;
  final bool isWorkoutDay;

  const _CalendarDay({
    required this.date,
    required this.dateStr,
    required this.isToday,
    required this.isRestDay,
    required this.isFuture,
    required this.isWorkoutDay,
  });
}

class _DayCell extends StatelessWidget {
  final _CalendarDay day;

  const _DayCell({required this.day});

  @override
  Widget build(BuildContext context) {
    final ThemeData theme = Theme.of(context);
    final bool isDark = theme.brightness == Brightness.dark;

    Color bgColor;
    Color textColor;
    Color? borderColor;
    double borderWidth = 0;

    if (day.isFuture) {
      bgColor = isDark ? Colors.grey.shade800 : Colors.grey.shade100;
      textColor = CupertinoColors.inactiveGray;
    } else if (day.isRestDay) {
      bgColor = AppColors.restBlue.withValues(alpha: 0.15);
      textColor = AppColors.restBlue;
    } else if (day.isWorkoutDay) {
      bgColor = AppColors.workoutGreen.withValues(alpha: 0.15);
      textColor = AppColors.workoutGreen;
    } else {
      bgColor = isDark ? Colors.grey.shade800 : Colors.grey.shade100;
      textColor = CupertinoColors.inactiveGray;
    }

    if (day.isToday) {
      borderColor = theme.colorScheme.primary;
      borderWidth = 2;
    }

    return Center(
      child: Container(
        width: 32,
        height: 32,
        decoration: BoxDecoration(
          color: bgColor,
          shape: BoxShape.circle,
          border: borderColor != null
              ? Border.all(color: borderColor, width: borderWidth)
              : null,
        ),
        child: Center(
          child: Text(
            '${day.date.day}',
            style: theme.textTheme.bodySmall?.copyWith(
              color: textColor,
              fontWeight: day.isToday ? FontWeight.bold : FontWeight.w500,
            ),
          ),
        ),
      ),
    );
  }
}

class _LegendItem extends StatelessWidget {
  final Color color;
  final String label;

  const _LegendItem({required this.color, required this.label});

  @override
  Widget build(BuildContext context) {
    final ThemeData theme = Theme.of(context);

    return Row(
      mainAxisSize: MainAxisSize.min,
      children: <Widget>[
        Container(
          width: 12,
          height: 12,
          decoration: BoxDecoration(
            color: color.withValues(alpha: 0.2),
            shape: BoxShape.circle,
            border: Border.all(color: color, width: 2),
          ),
        ),
        const SizedBox(width: 6),
        Text(
          label,
          style: theme.textTheme.bodySmall?.copyWith(
            color: CupertinoColors.inactiveGray,
          ),
        ),
      ],
    );
  }
}