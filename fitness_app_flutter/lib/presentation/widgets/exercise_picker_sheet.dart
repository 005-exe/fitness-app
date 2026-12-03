/// Exercise picker bottom sheet for logging workouts.
library;

import 'package:flutter/material.dart';
import 'package:flutter/cupertino.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../core/constants/design_tokens.dart';
import '../../../data/models/workout.dart';

class ExercisePickerSheet extends ConsumerWidget {
  final ScheduleExercise exercise;
  final VoidCallback onLog;

  const ExercisePickerSheet({
    required this.exercise,
    required this.onLog,
    super.key,
  });

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final ThemeData theme = Theme.of(context);
    final bool isDark = theme.brightness == Brightness.dark;

    return Container(
      height: MediaQuery.of(context).size.height * 0.6,
      decoration: BoxDecoration(
        color: isDark ? const Color(0xFF1E293B) : Colors.white,
        borderRadius: const BorderRadius.vertical(top: Radius.circular(24)),
      ),
      child: Column(
        children: <Widget>[
          // Drag handle
          Container(
            margin: const EdgeInsets.only(top: 12),
            width: 40,
            height: 5,
            decoration: BoxDecoration(
              color: CupertinoColors.inactiveGray,
              borderRadius: BorderRadius.circular(3),
            ),
          ),

          // Header
          Padding(
            padding: const EdgeInsets.fromLTRB(20, 16, 20, 8),
            child: Row(
              children: <Widget>[
                Container(
                  padding: const EdgeInsets.all(12),
                  decoration: BoxDecoration(
                    color: _getMuscleColor(exercise.muscleGroup ?? '').withValues(alpha: 0.15),
                    borderRadius: BorderRadius.circular(12),
                  ),
                  child: Icon(
                    _getMuscleIcon(exercise.muscleGroup ?? ''),
                    color: _getMuscleColor(exercise.muscleGroup ?? ''),
                    size: 24,
                  ),
                ),
                const SizedBox(width: 16),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: <Widget>[
                      Text(
                        exercise.name,
                        style: theme.textTheme.titleLarge?.copyWith(
                          fontWeight: FontWeight.bold,
                        ),
                      ),
                      Text(
                        '${exercise.sets} sets × ${exercise.reps} reps',
                        style: theme.textTheme.bodyMedium?.copyWith(
                          color: CupertinoColors.inactiveGray,
                        ),
                      ),
                    ],
                  ),
                ),
              ],
            ),
          ),

          const Divider(height: 1),

          // Quick actions
          Padding(
            padding: const EdgeInsets.all(16),
            child: Row(
              children: <Widget>[
                Expanded(
                  child: _QuickActionButton(
                    icon: CupertinoIcons.checkmark_circle_fill,
                    label: 'Log as Planned',
                    color: AppColors.workoutGreen,
                    onTap: onLog,
                  ),
                ),
                const SizedBox(width: 12),
                Expanded(
                  child: _QuickActionButton(
                    icon: CupertinoIcons.pencil,
                    label: 'Custom Sets/Reps',
                    color: AppColors.primary,
                    onTap: () {
                      Navigator.pop(context);
                      // TODO: Open custom sets/reps sheet
                    },
                  ),
                ),
              ],
            ),
          ),

          // Exercise details
          Expanded(
            child: SingleChildScrollView(
              padding: const EdgeInsets.symmetric(horizontal: 16),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: <Widget>[
                  _DetailSection(
                    title: 'Target',
                    children: <Widget>[
                      _DetailRow('Sets', '${exercise.sets}'),
                      _DetailRow('Reps', '${exercise.reps}'),
                      _DetailRow('Type', exercise.isBodyweight ? 'Bodyweight' : 'Weighted'),
                    ],
                  ),

                  const SizedBox(height: 16),

                  _DetailSection(
                    title: 'Muscle Group',
                    children: <Widget>[
                      _DetailRow('', exercise.muscleGroup ?? 'Unknown', showLabel: false),
                    ],
                  ),

                  const SizedBox(height: 16),

                  _DetailSection(
                    title: 'Equipment',
                    children: <Widget>[
                      _DetailRow('', _formatEquipment(exercise.equipment ?? 'bodyweight'), showLabel: false),
                    ],
                  ),
                ],
              ),
            ),
          ),

          // Close button
          Padding(
            padding: const EdgeInsets.fromLTRB(16, 0, 16, 24),
            child: CupertinoButton(
              onPressed: () => Navigator.pop(context),
              borderRadius: BorderRadius.circular(12),
              color: isDark ? Colors.grey.shade800 : Colors.grey.shade100,
              child: Text(
                'Close',
                style: theme.textTheme.bodyLarge?.copyWith(
                  fontWeight: FontWeight.w600,
                ),
              ),
            ),
          ),
        ],
      ),
    );
  }

  String _formatEquipment(String equipment) => equipment
        .split('_')
        .map((String word) => word[0].toUpperCase() + word.substring(1))
        .join(' ');

  Color _getMuscleColor(String? muscleGroup) {
    final String group = muscleGroup?.toLowerCase() ?? '';
    switch (group) {
      case 'chest':
        return const Color(0xFFEF4444);
      case 'back':
        return const Color(0xFF8B5CF6);
      case 'legs':
        return const Color(0xFFF97316);
      case 'shoulders':
        return const Color(0xFF06B6D4);
      case 'arms':
        return const Color(0xFFEC4899);
      case 'core':
        return const Color(0xFF22C55E);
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

class _QuickActionButton extends StatelessWidget {
  final IconData icon;
  final String label;
  final Color color;
  final VoidCallback onTap;

  const _QuickActionButton({
    required this.icon,
    required this.label,
    required this.color,
    required this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    final ThemeData theme = Theme.of(context);

    return CupertinoButton(
      onPressed: onTap,
      borderRadius: BorderRadius.circular(12),
      padding: const EdgeInsets.symmetric(vertical: 16),
      color: color.withValues(alpha: 0.15),
      child: Column(
        children: <Widget>[
          Icon(icon, color: color, size: 24),
          const SizedBox(height: 8),
          Text(
            label,
            style: theme.textTheme.bodyMedium?.copyWith(
              fontWeight: FontWeight.w600,
              color: color,
            ),
            textAlign: TextAlign.center,
          ),
        ],
      ),
    );
  }
}

class _DetailSection extends StatelessWidget {
  final String title;
  final List<Widget> children;

  const _DetailSection({required this.title, required this.children});

  @override
  Widget build(BuildContext context) {
    final ThemeData theme = Theme.of(context);

    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: <Widget>[
        Text(
          title,
          style: theme.textTheme.bodySmall?.copyWith(
            fontWeight: FontWeight.w600,
            color: CupertinoColors.inactiveGray,
            letterSpacing: 0.5,
          ),
        ),
        const SizedBox(height: 8),
        Container(
          decoration: BoxDecoration(
            color: theme.colorScheme.surface,
            borderRadius: BorderRadius.circular(12),
            border: Border.all(color: theme.dividerColor),
          ),
          child: Column(children: children),
        ),
      ],
    );
  }
}

class _DetailRow extends StatelessWidget {
  final String label;
  final String value;
  final bool showLabel;

  const _DetailRow(this.label, this.value, {this.showLabel = true});

  @override
  Widget build(BuildContext context) {
    final ThemeData theme = Theme.of(context);

    return Padding(
      padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
      child: showLabel
          ? Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: <Widget>[
                Text(label, style: theme.textTheme.bodyMedium?.copyWith(
                  color: CupertinoColors.inactiveGray,
                )),
                Text(value, style: theme.textTheme.bodyMedium?.copyWith(
                  fontWeight: FontWeight.w600,
                )),
              ],
            )
          : Row(
              children: <Widget>[
                Text(value, style: theme.textTheme.bodyMedium?.copyWith(
                  fontWeight: FontWeight.w600,
                )),
              ],
            ),
    );
  }
}