/// Workout summary card showing today's scheduled exercises.
library;

import 'package:flutter/material.dart';
import 'package:flutter/cupertino.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../../../core/constants/design_tokens.dart';
import '../../../data/models/workout.dart';
import '../providers/workout_providers.dart';
import 'progress_ring.dart';

class WorkoutSummaryCard extends ConsumerWidget {
  final List<ScheduleExercise> exercises;

  const WorkoutSummaryCard({required this.exercises, super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final ThemeData theme = Theme.of(context);
    final bool isDark = theme.brightness == Brightness.dark;

    if (exercises.isEmpty) {
      return _RestDayCard();
    }

    final List<int> completedExercises = ref.watch(todaysCompletedExercisesProvider);
    final int completedCount = completedExercises.length;
    final int totalCount = exercises.length;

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
                  color: AppColors.workoutGreen.withValues(alpha: 0.15),
                  borderRadius: BorderRadius.circular(12),
                ),
                child: const Icon(
                  CupertinoIcons.chart_bar_fill,
                  color: AppColors.workoutGreen,
                  size: 24,
                ),
              ),
              const SizedBox(width: 12),
              Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: <Widget>[
                  Text(
                    'Today\'s Workout',
                    style: theme.textTheme.bodySmall?.copyWith(
                      color: CupertinoColors.inactiveGray,
                    ),
                  ),
                  Text(
                    '$completedCount / $totalCount exercises',
                    style: theme.textTheme.titleLarge?.copyWith(
                      fontWeight: FontWeight.bold,
                    ),
                  ),
                ],
              ),
              const Spacer(),
              // Progress ring
              ProgressRing(
                progress: totalCount > 0 ? completedCount / totalCount : 0.0,
                color: AppColors.workoutGreen,
                child: Text(
                  totalCount > 0 ? '${((completedCount / totalCount) * 100).round()}%' : '0%',
                  style: theme.textTheme.bodySmall?.copyWith(
                    fontWeight: FontWeight.bold,
                  ),
                ),
              ),
            ],
          ),

          const SizedBox(height: 16),

          // Exercise list
          ListView.separated(
            shrinkWrap: true,
            physics: const NeverScrollableScrollPhysics(),
            itemCount: exercises.length,
            separatorBuilder: (_, __) => const SizedBox(height: 12),
            itemBuilder: (BuildContext context, int index) {
              final ScheduleExercise exercise = exercises[index];
              final bool isCompleted = completedExercises.contains(exercise.exerciseId);

              return _ExerciseTile(
                exercise: exercise,
                isCompleted: isCompleted,
                onTap: () {
                  if (!isCompleted) {
                    ref.read(selectedExerciseProvider.notifier).select(
                      Exercise(
                        id: exercise.exerciseId,
                        name: exercise.name,
                        muscleGroup: exercise.muscleGroup,
                        equipment: exercise.equipment,
                        isBodyweight: exercise.isBodyweight,
                      ),
                    );
                    context.push('/workouts/log/${exercise.exerciseId}');
                  }
                },
              );
            },
          ),
        ],
      ),
    );
  }
}

/// Provider for completed exercises today
final Provider<List<int>> todaysCompletedExercisesProvider = Provider<List<int>>((ProviderRef<List<int>> ref) {
  // This would fetch from workout logs for today
  // For now, return empty list
  return <int>[];
});

class _ExerciseTile extends StatelessWidget {
  final ScheduleExercise exercise;
  final bool isCompleted;
  final VoidCallback onTap;

  const _ExerciseTile({
    required this.exercise,
    required this.isCompleted,
    required this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    final ThemeData theme = Theme.of(context);

    return InkWell(
      onTap: onTap,
      borderRadius: BorderRadius.circular(12),
      child: Container(
        padding: const EdgeInsets.all(16),
        decoration: BoxDecoration(
          color: isCompleted
              ? AppColors.workoutGreen.withValues(alpha: 0.1)
              : theme.colorScheme.surface,
          borderRadius: BorderRadius.circular(12),
          border: Border.all(
            color: isCompleted
                ? AppColors.workoutGreen.withValues(alpha: 0.3)
                : theme.dividerColor,
          ),
        ),
        child: Row(
          children: <Widget>[
            // Muscle group indicator
            Container(
              width: 40,
              height: 40,
              decoration: BoxDecoration(
                color: _getMuscleColor(exercise.muscleGroup).withValues(alpha: 0.15),
                borderRadius: BorderRadius.circular(10),
              ),
              child: Icon(
                _getMuscleIcon(exercise.muscleGroup),
                color: _getMuscleColor(exercise.muscleGroup),
                size: 20,
              ),
            ),
            const SizedBox(width: 12),
            // Exercise info
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: <Widget>[
                  Text(
                    exercise.name,
                    style: theme.textTheme.bodyLarge?.copyWith(
                      fontWeight: FontWeight.w600,
                      color: isCompleted ? AppColors.workoutGreen : null,
                    ),
                  ),
                  const SizedBox(height: 2),
                  Text(
                    '${exercise.sets} sets × ${exercise.reps} reps',
                    style: theme.textTheme.bodySmall?.copyWith(
                      color: CupertinoColors.inactiveGray,
                    ),
                  ),
                ],
              ),
            ),
            // Status/complete button
            if (isCompleted)
              Container(
                padding: const EdgeInsets.all(8),
                decoration: BoxDecoration(
                  color: AppColors.workoutGreen,
                  borderRadius: BorderRadius.circular(8),
                ),
                child: const Icon(
                  CupertinoIcons.checkmark,
                  color: Colors.white,
                  size: 16,
                ),
              )
            else
              CupertinoButton(
                padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
                color: AppColors.workoutGreen,
                borderRadius: BorderRadius.circular(8),
                onPressed: onTap,
                child: Text(
                  'Log',
                  style: theme.textTheme.bodySmall?.copyWith(
                    color: Colors.white,
                    fontWeight: FontWeight.w600,
                  ),
                ),
              ),
          ],
        ),
      ),
    );
  }

  Color _getMuscleColor(String? muscleGroup) {
    final String group = muscleGroup?.toLowerCase() ?? '';
    switch (group) {
      case 'chest':
        return const Color(0xFFEF4444); // Red
      case 'back':
        return const Color(0xFF8B5CF6); // Purple
      case 'legs':
        return const Color(0xFFF97316); // Orange
      case 'shoulders':
        return const Color(0xFF06B6D4); // Cyan
      case 'arms':
        return const Color(0xFFEC4899); // Pink
      case 'core':
        return const Color(0xFF22C55E); // Green
      default:
        return AppColors.workoutGreen;
    }
  }

  IconData _getMuscleIcon(String? muscleGroup) {
    final String group = muscleGroup?.toLowerCase() ?? '';
    switch (group) {
      case 'chest':
        return CupertinoIcons.heart_fill;
      case 'back':
        return CupertinoIcons.arrow_up_arrow_down;
      case 'legs':
        return CupertinoIcons.chart_bar_fill;
      case 'shoulders':
        return CupertinoIcons.arrow_up_left_arrow_down_right;
      case 'arms':
        return CupertinoIcons.chart_bar_fill;
      case 'core':
        return CupertinoIcons.circle_fill;
      default:
        return CupertinoIcons.chart_bar_fill;
    }
  }
}

class _RestDayCard extends StatelessWidget {
  @override
  Widget build(BuildContext context) {
    final ThemeData theme = Theme.of(context);
    final bool isDark = theme.brightness == Brightness.dark;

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
        children: <Widget>[
          Container(
            padding: const EdgeInsets.all(16),
            decoration: BoxDecoration(
              color: AppColors.restBlue.withValues(alpha: 0.15),
              borderRadius: BorderRadius.circular(16),
            ),
            child: const Icon(
              CupertinoIcons.moon_stars_fill,
              color: AppColors.restBlue,
              size: 32,
            ),
          ),
          const SizedBox(height: 16),
          Text(
            'Rest Day',
            style: theme.textTheme.titleLarge?.copyWith(
              fontWeight: FontWeight.bold,
              color: AppColors.restBlue,
            ),
          ),
          const SizedBox(height: 4),
          Text(
            'Take time to recover. Your muscles grow during rest!',
            style: theme.textTheme.bodyMedium?.copyWith(
              color: CupertinoColors.inactiveGray,
            ),
            textAlign: TextAlign.center,
          ),
        ],
      ),
    );
  }
}