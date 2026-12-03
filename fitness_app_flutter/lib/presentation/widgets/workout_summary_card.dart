/// "Today's workout" section: the logged workout or the scheduled reminder,
/// with completion status living inside the card.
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
    final Workout? logged = workout;
    final String status =
        logged != null ? 'COMPLETE' : isRestDay ? 'RECOVERY' : 'UP NEXT';
    final Color statusColor = logged != null
        ? AppColors.workoutDone
        : isRestDay
            ? AppColors.restDay
            : AppColors.amber;
    final IconData leadingIcon = logged != null
        ? Icons.check_circle_outline
        : isRestDay
            ? Icons.bedtime_outlined
            : Icons.fitness_center;
    final String title = logged != null
        ? ((logged.name?.isNotEmpty ?? false) ? logged.name! : 'Workout')
        : isRestDay
            ? 'Scheduled recovery'
            : '$focus training';
    final String subtitle = logged != null
        ? logged.exercises.isEmpty
            ? 'No exercises logged'
            : '${logged.exercises.length} exercise${logged.exercises.length == 1 ? '' : 's'} · '
                '${logged.totalSets} set${logged.totalSets == 1 ? '' : 's'} logged'
        : isRestDay
            ? 'Rest or add light activity — both protect your streak.'
            : 'Tap to open the workout schedule.';

    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: <Widget>[
        Row(
          children: <Widget>[
            const Expanded(
              child: Text("Today's workout", style: AppText.sectionTitle),
            ),
            Text(
              '$dayLabel · ${isRestDay ? 'Recovery' : focus}',
              style: AppText.caption,
              overflow: TextOverflow.ellipsis,
            ),
          ],
        ),
        const SizedBox(height: 10),
        AppCard(
          onTap: onTap,
          padding: const EdgeInsets.all(16),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: <Widget>[
              Row(
                children: <Widget>[
                  Container(
                    padding: const EdgeInsets.symmetric(
                      horizontal: 9,
                      vertical: 4,
                    ),
                    decoration: BoxDecoration(
                      borderRadius: BorderRadius.circular(AppRadius.md),
                      border: Border.all(color: statusColor),
                    ),
                    child: Row(
                      mainAxisSize: MainAxisSize.min,
                      children: <Widget>[
                        Container(
                          width: 7,
                          height: 7,
                          decoration: BoxDecoration(
                            color: statusColor,
                            shape: BoxShape.circle,
                          ),
                        ),
                        const SizedBox(width: 6),
                        Text(
                          status,
                          style: TextStyle(
                            fontSize: 10,
                            fontWeight: FontWeight.w700,
                            letterSpacing: 0.8,
                            color: statusColor,
                          ),
                        ),
                      ],
                    ),
                  ),
                  const Spacer(),
                  const Icon(
                    Icons.arrow_forward,
                    size: 20,
                    color: AppColors.textSecondary,
                  ),
                ],
              ),
              const SizedBox(height: 14),
              Row(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: <Widget>[
                  Icon(leadingIcon, size: 30, color: statusColor),
                  const SizedBox(width: 12),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: <Widget>[
                        Text(
                          title,
                          style: const TextStyle(
                            fontSize: 17,
                            fontWeight: FontWeight.w700,
                            color: AppColors.textPrimary,
                          ),
                        ),
                        const SizedBox(height: 4),
                        Text(subtitle, style: AppText.bodySmall),
                        if (logged != null &&
                            (logged.durationMinutes ?? 0) > 0) ...<Widget>[
                          const SizedBox(height: 6),
                          Text(
                            '${logged.durationMinutes} min · ${logged.date}',
                            style: AppText.caption.copyWith(
                              fontFeatures: const <FontFeature>[
                                FontFeature.tabularFigures(),
                              ],
                            ),
                          ),
                        ],
                      ],
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 14),
              Text(
                logged != null ? 'Review session' : 'Open workout schedule',
                style: const TextStyle(
                  fontSize: 13,
                  fontWeight: FontWeight.w600,
                  color: AppColors.primary,
                ),
              ),
            ],
          ),
        ),
      ],
    );
  }
}
