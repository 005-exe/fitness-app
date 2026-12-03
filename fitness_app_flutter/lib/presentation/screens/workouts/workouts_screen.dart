/// Workouts screen - 7-day schedule, exercise picker, sets/reps logging.
/// Matches the React Native Workouts tab.
library;

import 'package:flutter/material.dart';
import 'package:flutter/cupertino.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../../../core/constants/design_tokens.dart'
    show AppColors;
import '../../widgets/grid_substrate.dart';
import '../../../data/models/workout.dart';
import '../../providers/workout_providers.dart';
import '../../widgets/schedule_day_card.dart';
import '../../widgets/exercise_picker_sheet.dart';

class WorkoutsScreen extends ConsumerStatefulWidget {
  const WorkoutsScreen({super.key});

  @override
  ConsumerState<WorkoutsScreen> createState() => _WorkoutsScreenState();
}

class _WorkoutsScreenState extends ConsumerState<WorkoutsScreen> {
  int _selectedDayIndex = 0;

  @override
  Widget build(BuildContext context) {
    final AsyncValue<List<ScheduleDay>> weeklyScheduleAsync = ref.watch(weeklyScheduleProvider);
    final AsyncValue<int> currentProgramDayAsync = ref.watch(currentProgramDayProvider);

    return CupertinoPageScaffold(
      navigationBar: CupertinoNavigationBar(
        middle: const Text('Workouts'),
        backgroundColor: Theme.of(context).scaffoldBackgroundColor,
        border: null,
        trailing: CupertinoButton(
          padding: EdgeInsets.zero,
          onPressed: () => context.push('/workouts/create-exercise'),
          child: const Icon(
            CupertinoIcons.plus,
            color: CupertinoColors.activeBlue,
          ),
        ),
      ),
      child: GridSubstrate(
        child: Column(
          children: <Widget>[
            // Program day indicator
            currentProgramDayAsync.when(
              data: (int programDay) => _ProgramDayBanner(programDay: programDay),
              loading: () => const SizedBox(height: 60),
              error: (_, __) => const SizedBox(height: 60),
            ),

            // Week navigation
            _WeekNavigator(
              onDaySelected: (int index) => setState(() => _selectedDayIndex = index),
              selectedIndex: _selectedDayIndex,
              currentProgramDay: currentProgramDayAsync.value,
            ),

            // Day schedule
            Expanded(
              child: weeklyScheduleAsync.when(
                data: (List<ScheduleDay> schedule) {
                  if (schedule.isEmpty) {
                    return _EmptySchedule();
                  }

                  final ScheduleDay? daySchedule = _selectedDayIndex < schedule.length
                      ? schedule[_selectedDayIndex]
                      : null;

                  if (daySchedule == null || daySchedule.exercises.isEmpty) {
                    return _RestDayView(dayName: _getDayName(_selectedDayIndex));
                  }

                  return ScheduleDayCard(
                    day: daySchedule,
                    onExerciseTap: (ScheduleExercise exercise) => _showExercisePicker(context, ref, exercise),
                  );
                },
                loading: () => const Center(child: CupertinoActivityIndicator()),
                error: (Object err, StackTrace stack) => Center(
                  child: Column(
                    mainAxisSize: MainAxisSize.min,
                    children: <Widget>[
                      const Icon(CupertinoIcons.exclamationmark_triangle, size: 48, color: CupertinoColors.systemRed),
                      const SizedBox(height: 16),
                      const Text('Failed to load schedule', style: TextStyle(color: CupertinoColors.systemRed)),
                      const SizedBox(height: 16),
                      CupertinoButton(
                        onPressed: () => ref.invalidate(weeklyScheduleProvider),
                        child: const Text('Retry'),
                      ),
                    ],
                  ),
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }

  void _showExercisePicker(BuildContext context, WidgetRef ref, ScheduleExercise exercise) {
    showCupertinoModalPopup(
      context: context,
      builder: (BuildContext context) => ExercisePickerSheet(
        exercise: exercise,
        onLog: () {
          Navigator.pop(context);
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
        },
      ),
    );
  }

  String _getDayName(int index) {
    const List<String> days = <String>['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    return days[index];
  }
}

class _ProgramDayBanner extends StatelessWidget {
  final int programDay;

  const _ProgramDayBanner({required this.programDay});

  @override
  Widget build(BuildContext context) {
    final ThemeData theme = Theme.of(context);

    if (programDay < 1) {
      return Container(
        margin: const EdgeInsets.all(16),
        padding: const EdgeInsets.all(16),
        decoration: BoxDecoration(
          color: AppColors.restBlue.withValues(alpha: 0.1),
          borderRadius: BorderRadius.circular(16),
          border: Border.all(color: AppColors.restBlue.withValues(alpha: 0.3)),
        ),
        child: Row(
          children: <Widget>[
            const Icon(CupertinoIcons.calendar_badge_plus, color: AppColors.restBlue, size: 24),
            const SizedBox(width: 12),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: <Widget>[
                  Text(
                    'Program Not Started',
                    style: theme.textTheme.bodyLarge?.copyWith(
                      fontWeight: FontWeight.w600,
                      color: AppColors.restBlue,
                    ),
                  ),
                  Text(
                    'Set a program start date in Profile to track progress',
                    style: theme.textTheme.bodySmall?.copyWith(
                      color: CupertinoColors.inactiveGray,
                    ),
                  ),
                ],
              ),
            ),
          ],
        ),
      );
    }

    return Container(
      margin: const EdgeInsets.all(16),
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        gradient: LinearGradient(
          colors: <Color>[AppColors.workoutGreen, AppColors.workoutGreen.withValues(alpha: 0.8)],
          begin: Alignment.topLeft,
          end: Alignment.bottomRight,
        ),
        borderRadius: BorderRadius.circular(16),
        boxShadow: <BoxShadow>[
          BoxShadow(
            color: AppColors.workoutGreen.withValues(alpha: 0.3),
            blurRadius: 10,
            offset: const Offset(0, 4),
          ),
        ],
      ),
      child: Row(
        children: <Widget>[
          Container(
            padding: const EdgeInsets.all(12),
            decoration: BoxDecoration(
              color: Colors.white.withValues(alpha: 0.2),
              borderRadius: BorderRadius.circular(12),
            ),
            child: const Icon(CupertinoIcons.calendar, color: Colors.white, size: 24),
          ),
          const SizedBox(width: 16),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: <Widget>[
                Text(
                  'Program Day $programDay',
                  style: theme.textTheme.titleLarge?.copyWith(
                    fontWeight: FontWeight.bold,
                    color: Colors.white,
                  ),
                ),
                Text(
                  _getPhaseText(programDay),
                  style: theme.textTheme.bodyMedium?.copyWith(
                    color: Colors.white.withValues(alpha: 0.9),
                  ),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }

  String _getPhaseText(int day) {
    if (day <= 7) return 'Week 1 - Foundation';
    if (day <= 14) return 'Week 2 - Building';
    if (day <= 21) return 'Week 3 - Intensity';
    if (day <= 28) return 'Week 4 - Peak';
    return 'Maintenance Phase';
  }
}

class _WeekNavigator extends ConsumerWidget {
  final Function(int) onDaySelected;
  final int selectedIndex;
  final int? currentProgramDay;

  const _WeekNavigator({
    required this.onDaySelected,
    required this.selectedIndex,
    this.currentProgramDay,
  });

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final ThemeData theme = Theme.of(context);
    final bool isDark = theme.brightness == Brightness.dark;

    const List<String> days = <String>['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    final DateTime today = DateTime.now();
    final int todayIndex = today.weekday % 7;
    // Calculate the start of the week (Sunday)
    final DateTime weekStart = today.subtract(Duration(days: todayIndex));

    return Container(
      height: 80,
      padding: const EdgeInsets.symmetric(vertical: 8),
      child: ListView.separated(
        scrollDirection: Axis.horizontal,
        padding: const EdgeInsets.symmetric(horizontal: 16),
        itemCount: 7,
        separatorBuilder: (_, __) => const SizedBox(width: 8),
        itemBuilder: (BuildContext context, int index) {
          final bool isSelected = index == selectedIndex;
          final bool isToday = index == todayIndex;
          final bool isCurrentProgramDay = (currentProgramDay != null && currentProgramDay! > 0) && ((currentProgramDay! - 1) % 7) == index;
          final DateTime dayDate = weekStart.add(Duration(days: index));
          final int dayNumber = dayDate.day;

          return GestureDetector(
            onTap: () => onDaySelected(index),
            child: AnimatedContainer(
              duration: const Duration(milliseconds: 150),
              width: 56,
              decoration: BoxDecoration(
                color: isSelected
                    ? AppColors.primary
                    : (isCurrentProgramDay
                        ? AppColors.workoutGreen.withValues(alpha: 0.15)
                        : (isDark ? Colors.grey.shade800 : Colors.white)),
                borderRadius: BorderRadius.circular(16),
                border: Border.all(
                  color: isSelected
                      ? AppColors.primary
                      : (isCurrentProgramDay
                          ? AppColors.workoutGreen
                          : (isDark ? Colors.grey.shade700 : Colors.grey.shade200)),
                  width: isCurrentProgramDay ? 2 : 1,
                ),
                boxShadow: isSelected
                    ? <BoxShadow>[
                        BoxShadow(
                          color: AppColors.primary.withValues(alpha: 0.3),
                          blurRadius: 8,
                          offset: const Offset(0, 2),
                        ),
                      ]
                    : null,
              ),
              child: Column(
                mainAxisAlignment: MainAxisAlignment.center,
                children: <Widget>[
                  Text(
                    days[index],
                    style: theme.textTheme.bodySmall?.copyWith(
                      fontWeight: FontWeight.w600,
                      color: isSelected
                          ? Colors.white
                          : (isCurrentProgramDay
                              ? AppColors.workoutGreen
                              : CupertinoColors.inactiveGray),
                    ),
                  ),
                  const SizedBox(height: 4),
                  Container(
                    width: 28,
                    height: 28,
                    decoration: BoxDecoration(
                      color: isSelected
                          ? Colors.white.withValues(alpha: 0.2)
                          : (isToday
                              ? AppColors.primary.withValues(alpha: 0.15)
                              : (isCurrentProgramDay
                                  ? AppColors.workoutGreen.withValues(alpha: 0.15)
                                  : Colors.transparent)),
                      shape: BoxShape.circle,
                    ),
                    child: Center(
                      child: Text(
                        '$dayNumber',
                        style: theme.textTheme.bodyMedium?.copyWith(
                          fontWeight: FontWeight.bold,
                          color: isSelected
                              ? Colors.white
                              : (isToday
                                  ? AppColors.primary
                                  : (isCurrentProgramDay
                                      ? AppColors.workoutGreen
                                      : null)),
                        ),
                      ),
                    ),
                  ),
                ],
              ),
            ),
          );
        },
      ),
    );
  }
}

class _RestDayView extends StatelessWidget {
  final String dayName;

  const _RestDayView({required this.dayName});

  @override
  Widget build(BuildContext context) {
    final ThemeData theme = Theme.of(context);

    return Center(
      child: Padding(
        padding: const EdgeInsets.all(32),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: <Widget>[
            Container(
              padding: const EdgeInsets.all(24),
              decoration: BoxDecoration(
                color: AppColors.restBlue.withValues(alpha: 0.1),
                shape: BoxShape.circle,
              ),
              child: const Icon(
                CupertinoIcons.moon_stars_fill,
                size: 48,
                color: AppColors.restBlue,
              ),
            ),
            const SizedBox(height: 24),
            Text(
              '$dayName - Rest Day',
              style: theme.textTheme.titleLarge?.copyWith(
                fontWeight: FontWeight.bold,
                color: AppColors.restBlue,
              ),
            ),
            const SizedBox(height: 8),
            Text(
              'No exercises scheduled. Enjoy your recovery!',
              style: theme.textTheme.bodyMedium?.copyWith(
                color: CupertinoColors.inactiveGray,
              ),
              textAlign: TextAlign.center,
            ),
          ],
        ),
      ),
    );
  }
}

class _EmptySchedule extends StatelessWidget {
  @override
  Widget build(BuildContext context) {
    final ThemeData theme = Theme.of(context);

    return Center(
      child: Padding(
        padding: const EdgeInsets.all(32),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: <Widget>[
            Container(
              padding: const EdgeInsets.all(24),
              decoration: BoxDecoration(
                color: AppColors.primary.withValues(alpha: 0.1),
                shape: BoxShape.circle,
              ),
              child: const Icon(
                CupertinoIcons.chart_bar_fill,
                size: 48,
                color: AppColors.primary,
              ),
            ),
            const SizedBox(height: 24),
            Text(
              'No Workout Schedule',
              style: theme.textTheme.titleLarge?.copyWith(
                fontWeight: FontWeight.bold,
              ),
            ),
            const SizedBox(height: 8),
            Text(
              'Set up a program in Profile to see your weekly schedule',
              style: theme.textTheme.bodyMedium?.copyWith(
                color: CupertinoColors.inactiveGray,
              ),
              textAlign: TextAlign.center,
            ),
          ],
        ),
      ),
    );
  }
}