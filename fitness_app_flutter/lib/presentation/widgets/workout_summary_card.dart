/// "Today's Workout" section: either the logged workout card or the scheduled
/// workout reminder card.
library;

import 'package:flutter/material.dart';

import '../../core/constants/design_tokens.dart';
import '../../data/models/workout.dart';
import 'app_card.dart';

class WorkoutSummaryCard extends StatelessWidget {
  const WorkoutSummaryCard({
    required this.workout,
    required this.dayLabel,
    required this.focus,
    required this.isRestDay,
    required this.onTap,
    super.key,
  });

  final Workout? workout;
  final String dayLabel;
  final String focus;
  final bool isRestDay;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    final Color badgeColor =
        isRestDay ? AppColors.restDay : AppColors.workoutDone;
    final String fullDayLabel = '$dayLabel • $focus';
    final Workout? logged = workout;

    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: <Widget>[
        const Text("Today's Workout", style: AppText.sectionTitle),
        const SizedBox(height: 10),
        if (logged == null)
          AppCard(
            onTap: onTap,
            child: Row(
              children: <Widget>[
                Container(
                  width: 52,
                  height: 52,
                  decoration: BoxDecoration(
                    color: AppColors.canvas,
                    borderRadius: BorderRadius.circular(AppRadius.xl),
                  ),
                  child: Icon(
                    isRestDay ? Icons.bedtime_outlined : Icons.fitness_center,
                    size: 30,
                    color: isRestDay
                        ? AppColors.textSecondary
                        : AppColors.textPrimary,
                  ),
                ),
                const SizedBox(width: 12),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: <Widget>[
                      Text(
                        isRestDay
                            ? 'Scheduled Rest Day'
                            : 'Workout Not Completed Yet',
                        style: const TextStyle(
                          fontSize: 17,
                          fontWeight: FontWeight.w700,
                          color: AppColors.textPrimary,
                        ),
                      ),
                      const SizedBox(height: 2),
                      Text(
                        isRestDay
                            ? 'Tap to log light activity or rest'
                            : "Today's focus: $focus",
                        style: const TextStyle(
                          fontSize: 12,
                          color: AppColors.textMuted,
                        ),
                      ),
                      const SizedBox(height: 6),
                      _DayPill(label: fullDayLabel, color: badgeColor),
                    ],
                  ),
                ),
                const Icon(
                  Icons.chevron_right,
                  size: 22,
                  color: AppColors.textSecondary,
                ),
              ],
            ),
          )
        else
          AppCard(
            onTap: onTap,
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: <Widget>[
                Row(
                  children: <Widget>[
                    Expanded(
                      child: Row(
                        crossAxisAlignment: CrossAxisAlignment.baseline,
                        textBaseline: TextBaseline.alphabetic,
                        children: <Widget>[
                          Flexible(
                            child: Text(
                              (logged.name?.isNotEmpty ?? false)
                                  ? logged.name!
                                  : 'Workout',
                              overflow: TextOverflow.ellipsis,
                              style: const TextStyle(
                                fontSize: 17,
                                fontWeight: FontWeight.w700,
                                color: AppColors.textPrimary,
                              ),
                            ),
                          ),
                          const SizedBox(width: 8),
                          Text(
                            logged.date,
                            style: const TextStyle(
                              fontSize: 12,
                              fontWeight: FontWeight.w500,
                              color: AppColors.textMuted,
                            ),
                          ),
                        ],
                      ),
                    ),
                    const SizedBox(width: 8),
                    _DayPill(label: fullDayLabel, color: badgeColor),
                    if ((logged.durationMinutes ?? 0) > 0) ...<Widget>[
                      const SizedBox(width: 8),
                      Text(
                        '${logged.durationMinutes} min',
                        style: const TextStyle(
                          fontSize: 12,
                          fontWeight: FontWeight.w600,
                          color: AppColors.textPrimary,
                        ),
                      ),
                    ],
                  ],
                ),
                const SizedBox(height: 8),
                Text(
                  logged.exercises.isEmpty
                      ? 'No exercises logged'
                      : '${logged.exercises.length} exercise${logged.exercises.length > 1 ? 's' : ''} · ${logged.totalSets} set${logged.totalSets == 1 ? '' : 's'}',
                  style: TextStyle(
                    fontSize: logged.exercises.isEmpty ? 15 : 13,
                    fontWeight: logged.exercises.isEmpty
                        ? FontWeight.w600
                        : FontWeight.w500,
                    color: logged.exercises.isEmpty
                        ? AppColors.textPrimary
                        : AppColors.textSecondary,
                  ),
                ),
              ],
            ),
          ),
      ],
    );
  }
}

class _DayPill extends StatelessWidget {
  const _DayPill({required this.label, required this.color});

  final String label;
  final Color color;

  @override
  Widget build(BuildContext context) => Container(
        padding: const EdgeInsets.symmetric(horizontal: 9, vertical: 3),
        decoration: BoxDecoration(
          color: color,
          borderRadius: BorderRadius.circular(AppRadius.md),
        ),
        child: Text(
          label,
          style: const TextStyle(
            fontSize: 10,
            fontWeight: FontWeight.w700,
            color: AppColors.textOnDark,
          ),
        ),
      );
}
