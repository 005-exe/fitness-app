/// Expandable day card used by the Workouts tab (schedule editor).
library;

import 'package:flutter/material.dart';

import '../../core/constants/design_tokens.dart';
import '../../core/utils/format_utils.dart';
import '../../data/models/workout.dart';

class ScheduleDayCard extends StatelessWidget {
  const ScheduleDayCard({
    required this.day,
    required this.index,
    required this.isExpanded,
    required this.isCurrentDay,
    required this.isSwapSource,
    required this.currentDayLabel,
    required this.onHeaderTap,
    required this.onHeaderLongPress,
    required this.onToggleDayType,
    required this.onEditExercise,
    required this.onRemoveExercise,
    required this.onAdd,
    required this.onApplyTemplate,
    required this.onLog,
    super.key,
  });

  final ScheduleDay day;
  final int index;
  final bool isExpanded;
  final bool isCurrentDay;
  final bool isSwapSource;
  final String currentDayLabel;
  final VoidCallback onHeaderTap;
  final VoidCallback onHeaderLongPress;
  final VoidCallback onToggleDayType;
  final void Function(int exerciseIndex) onEditExercise;
  final void Function(int exerciseIndex) onRemoveExercise;
  final VoidCallback onAdd;
  final void Function(String template) onApplyTemplate;
  final VoidCallback onLog;

  Color get _accent =>
      day.isRestDay ? AppColors.restDay : AppColors.workoutDone;

  @override
  Widget build(BuildContext context) => Container(
        margin: const EdgeInsets.only(bottom: 12),
        decoration: AppDecor.card(
          color: isSwapSource ? AppColors.amberSurface : AppColors.surface,
        ).copyWith(
          border: Border.all(
            color: isSwapSource ? AppColors.amberBorder : AppColors.border,
          ),
        ),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: <Widget>[
            GestureDetector(
              onTap: onHeaderTap,
              onLongPress: onHeaderLongPress,
              behavior: HitTestBehavior.opaque,
              child: Padding(
                padding: const EdgeInsets.all(14),
                child: Row(
                  children: <Widget>[
                    Container(
                      width: 10,
                      height: 10,
                      decoration: BoxDecoration(
                        color: _accent,
                        shape: BoxShape.circle,
                      ),
                    ),
                    const SizedBox(width: 10),
                    Expanded(
                      child: Text(
                        day.label,
                        style: const TextStyle(
                          fontSize: 17,
                          fontWeight: FontWeight.w700,
                          color: AppColors.textPrimary,
                        ),
                      ),
                    ),
                    if (isCurrentDay)
                      Container(
                        margin: const EdgeInsets.only(right: 8),
                        padding: const EdgeInsets.symmetric(
                            horizontal: 8, vertical: 2),
                        decoration: BoxDecoration(
                          color: AppColors.surfaceMuted,
                          borderRadius: BorderRadius.circular(AppRadius.pill),
                        ),
                        child: const Text(
                          'TODAY',
                          style: TextStyle(
                            fontSize: 9,
                            fontWeight: FontWeight.w700,
                            letterSpacing: 0.5,
                            color: AppColors.textSecondary,
                          ),
                        ),
                      )
                    else
                      Padding(
                        padding: const EdgeInsets.only(right: 8),
                        child: Text(
                          currentDayLabel,
                          style: const TextStyle(
                            fontSize: 10,
                            fontWeight: FontWeight.w600,
                            color: AppColors.textFaint,
                          ),
                        ),
                      ),
                    Column(
                      crossAxisAlignment: CrossAxisAlignment.end,
                      children: <Widget>[
                        Text(
                          day.focus,
                          style: TextStyle(
                            fontSize: 14,
                            fontWeight: FontWeight.w700,
                            color: _accent,
                          ),
                        ),
                        if (!day.isRestDay && day.exercises.isNotEmpty)
                          Text(
                            plural(day.exercises.length, 'exercise'),
                            style: const TextStyle(
                              fontSize: 11,
                              color: AppColors.textMuted,
                            ),
                          ),
                      ],
                    ),
                    const SizedBox(width: 6),
                    Icon(
                      isExpanded
                          ? Icons.keyboard_arrow_up
                          : Icons.keyboard_arrow_down,
                      size: 22,
                      color: AppColors.textSecondary,
                    ),
                  ],
                ),
              ),
            ),
            if (isExpanded) ...<Widget>[
              const Divider(height: 1, color: AppColors.border),
              Padding(
                padding: const EdgeInsets.all(14),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: <Widget>[
                    _DayTypeToggle(
                      isRestDay: day.isRestDay,
                      onChanged: onToggleDayType,
                    ),
                    const SizedBox(height: 14),
                    if (day.isRestDay)
                      ..._buildRestDay(context)
                    else
                      ..._buildTrainingDay(context),
                  ],
                ),
              ),
            ],
          ],
        ),
      );

  List<Widget> _buildRestDay(BuildContext context) => <Widget>[
        if (day.exercises.isNotEmpty) ...<Widget>[
          _exerciseList(),
          const SizedBox(height: 10),
        ],
        Text(
          day.exercises.isEmpty
              ? 'Rest day — tap + to add light activity'
              : 'Rest day — tap + to add more light activity',
          style: const TextStyle(fontSize: 13, color: AppColors.textMuted),
        ),
        const SizedBox(height: 12),
        _PrimaryAction(
          label: 'Add Activity',
          icon: Icons.add,
          onTap: onAdd,
        ),
        if (day.exercises.isNotEmpty) ...<Widget>[
          const SizedBox(height: 10),
          if (isCurrentDay)
            _PrimaryAction(
              label: 'Log Rest Activity',
              icon: Icons.check_circle_outline,
              onTap: onLog,
            )
          else
            const _NotTodayNote(),
        ],
      ];

  List<Widget> _buildTrainingDay(BuildContext context) {
    if (day.exercises.isEmpty) {
      return <Widget>[
        const Text(
          'No exercises yet',
          textAlign: TextAlign.center,
          style: TextStyle(fontSize: 14, color: AppColors.textMuted),
        ),
        const SizedBox(height: 12),
        _PrimaryAction(
          label: 'Add Exercise',
          icon: Icons.add,
          onTap: onAdd,
        ),
      ];
    }

    return <Widget>[
      _exerciseList(),
      const SizedBox(height: 10),
      OutlinedButton.icon(
        onPressed: onAdd,
        icon: const Icon(Icons.add, size: 18),
        label: const Text('Add Exercise'),
        style: OutlinedButton.styleFrom(
          foregroundColor: AppColors.textPrimary,
          side: const BorderSide(color: AppColors.border),
          padding: const EdgeInsets.symmetric(vertical: 12),
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(AppRadius.lg),
          ),
        ),
      ),
      const SizedBox(height: 14),
      Row(
        children: <Widget>[
          const Text(
            'Quick Apply:',
            style: TextStyle(
              fontSize: 12,
              fontWeight: FontWeight.w600,
              color: AppColors.textMuted,
            ),
          ),
          const SizedBox(width: 8),
          for (final String template in <String>['Push', 'Legs', 'Pull'])
            Padding(
              padding: const EdgeInsets.only(right: 6),
              child: GestureDetector(
                onTap: () => onApplyTemplate(template),
                child: Container(
                  padding:
                      const EdgeInsets.symmetric(horizontal: 10, vertical: 5),
                  decoration: BoxDecoration(
                    color: AppColors.surfaceMuted,
                    borderRadius: BorderRadius.circular(AppRadius.pill),
                    border: Border.all(color: AppColors.border),
                  ),
                  child: Text(
                    template,
                    style: const TextStyle(
                      fontSize: 12,
                      fontWeight: FontWeight.w600,
                      color: AppColors.textPrimary,
                    ),
                  ),
                ),
              ),
            ),
        ],
      ),
      const SizedBox(height: 14),
      if (isCurrentDay)
        _PrimaryAction(
          label: 'Log Workout',
          icon: Icons.check_circle_outline,
          onTap: onLog,
        )
      else
        const _NotTodayNote(),
    ];
  }

  Widget _exerciseList() => Column(
        children: <Widget>[
          for (int exerciseIndex = 0;
              exerciseIndex < day.exercises.length;
              exerciseIndex++)
            Padding(
              padding: EdgeInsets.only(
                bottom: exerciseIndex == day.exercises.length - 1 ? 0 : 10,
              ),
              child: _ExerciseRow(
                exercise: day.exercises[exerciseIndex],
                setsLabel: day.isRestDay
                    ? (day.exercises[exerciseIndex].repsDisplay ??
                        '${day.exercises[exerciseIndex].sets} × ${day.exercises[exerciseIndex].reps}')
                    : '${day.exercises[exerciseIndex].sets} × ${day.exercises[exerciseIndex].repsDisplay ?? day.exercises[exerciseIndex].reps}',
                onEdit: () => onEditExercise(exerciseIndex),
                onRemove: () => onRemoveExercise(exerciseIndex),
              ),
            ),
        ],
      );
}

class _ExerciseRow extends StatelessWidget {
  const _ExerciseRow({
    required this.exercise,
    required this.setsLabel,
    required this.onEdit,
    required this.onRemove,
  });

  final ScheduleExercise exercise;
  final String setsLabel;
  final VoidCallback onEdit;
  final VoidCallback onRemove;

  @override
  Widget build(BuildContext context) => Row(
        children: <Widget>[
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: <Widget>[
                Text(
                  exercise.name,
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                  style: const TextStyle(
                    fontSize: 15,
                    fontWeight: FontWeight.w600,
                    color: AppColors.textPrimary,
                  ),
                ),
                if (exercise.muscleGroup != null || exercise.equipment != null)
                  Padding(
                    padding: const EdgeInsets.only(top: 2),
                    child: Text(
                      <String>[
                        if (exercise.muscleGroup != null)
                          titleCase(exercise.muscleGroup!),
                        if (exercise.equipment != null) exercise.equipment!,
                      ].join(' · '),
                      style: const TextStyle(
                        fontSize: 11,
                        color: AppColors.textMuted,
                      ),
                    ),
                  ),
              ],
            ),
          ),
          const SizedBox(width: 8),
          Container(
            padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
            decoration: BoxDecoration(
              color: AppColors.surfaceMuted,
              borderRadius: BorderRadius.circular(AppRadius.sm),
            ),
            child: Text(
              setsLabel,
              style: const TextStyle(
                fontSize: 11,
                fontWeight: FontWeight.w700,
                color: AppColors.textPrimary,
              ),
            ),
          ),
          IconButton(
            onPressed: onEdit,
            visualDensity: VisualDensity.compact,
            splashRadius: 18,
            icon: const Icon(
              Icons.edit_outlined,
              size: 19,
              color: AppColors.textPrimary,
            ),
          ),
          IconButton(
            onPressed: onRemove,
            visualDensity: VisualDensity.compact,
            splashRadius: 18,
            icon: const Icon(
              Icons.delete_outline,
              size: 19,
              color: AppColors.destructive,
            ),
          ),
        ],
      );
}

class _DayTypeToggle extends StatelessWidget {
  const _DayTypeToggle({required this.isRestDay, required this.onChanged});

  final bool isRestDay;
  final VoidCallback onChanged;

  @override
  Widget build(BuildContext context) => Container(
        padding: const EdgeInsets.all(3),
        decoration: BoxDecoration(
          color: AppColors.surfaceMuted,
          borderRadius: BorderRadius.circular(AppRadius.lg),
        ),
        child: Row(
          children: <Widget>[
            _Option(
              label: 'Training Day',
              active: !isRestDay,
              onTap: onChanged,
            ),
            _Option(
              label: 'Rest Day',
              active: isRestDay,
              onTap: onChanged,
            ),
          ],
        ),
      );
}

class _Option extends StatelessWidget {
  const _Option({
    required this.label,
    required this.active,
    required this.onTap,
  });

  final String label;
  final bool active;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) => Expanded(
        child: GestureDetector(
          onTap: onTap,
          child: AnimatedContainer(
            duration: const Duration(milliseconds: 150),
            padding: const EdgeInsets.symmetric(vertical: 8),
            decoration: BoxDecoration(
              color: active ? AppColors.surface : Colors.transparent,
              borderRadius: BorderRadius.circular(AppRadius.md),
              border: Border.all(
                color: active ? AppColors.border : Colors.transparent,
              ),
            ),
            child: Text(
              label,
              textAlign: TextAlign.center,
              style: TextStyle(
                fontSize: 13,
                fontWeight: active ? FontWeight.w700 : FontWeight.w500,
                color: active ? AppColors.textPrimary : AppColors.textMuted,
              ),
            ),
          ),
        ),
      );
}

class _PrimaryAction extends StatelessWidget {
  const _PrimaryAction({
    required this.label,
    required this.icon,
    required this.onTap,
  });

  final String label;
  final IconData icon;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) => SizedBox(
        height: 46,
        child: Material(
          color: AppColors.textPrimary,
          borderRadius: BorderRadius.circular(AppRadius.lg),
          child: InkWell(
            onTap: onTap,
            borderRadius: BorderRadius.circular(AppRadius.lg),
            child: Row(
              mainAxisAlignment: MainAxisAlignment.center,
              children: <Widget>[
                Icon(icon, size: 20, color: AppColors.textOnDark),
                const SizedBox(width: 8),
                Text(
                  label,
                  style: const TextStyle(
                    fontSize: 15,
                    fontWeight: FontWeight.w700,
                    color: AppColors.textOnDark,
                  ),
                ),
              ],
            ),
          ),
        ),
      );
}

class _NotTodayNote extends StatelessWidget {
  const _NotTodayNote();

  @override
  Widget build(BuildContext context) => const Text(
        "Only today's day can be logged",
        textAlign: TextAlign.center,
        style: TextStyle(fontSize: 12, color: AppColors.textMuted),
      );
}
