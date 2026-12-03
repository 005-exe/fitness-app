/// Workouts tab — 7-day schedule editor with per-day training/rest toggles,
/// exercise picker, quick-apply templates and workout logging.
/// Mirrors `mobile/app/(tabs)/workouts.tsx`.
library;

import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../core/constants/design_tokens.dart';
import '../../../core/constants/schedule_constants.dart';
import '../../../core/storage/storage_service.dart';
import '../../../core/utils/date_utils.dart';
import '../../../core/utils/schedule_store.dart';
import '../../../data/models/workout.dart';
import '../../providers/api_providers.dart';
import '../../widgets/exercise_picker_sheet.dart';
import '../../widgets/page_scaffold.dart';
import '../../widgets/schedule_day_card.dart';
import '../../widgets/sets_reps_sheet.dart';
import '../../widgets/sheet.dart';

class WorkoutsScreen extends ConsumerStatefulWidget {
  const WorkoutsScreen({super.key});

  @override
  ConsumerState<WorkoutsScreen> createState() => _WorkoutsScreenState();
}

class _WorkoutsScreenState extends ConsumerState<WorkoutsScreen> {
  bool _loading = true;
  List<Exercise> _exercises = <Exercise>[];
  List<ScheduleDay> _schedule = buildInitialSchedule();
  String _programStart = '';
  int? _expandedIndex;
  int? _swapSourceIndex;

  StorageService get _storage => ref.read(storageServiceProvider);

  int get _currentDayIndex => programDayIndex(_programStart);

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    if (mounted) setState(() => _loading = true);
    // Resolve `ref` before awaiting so we never touch it after disposal.
    final StorageService storage = _storage;

    List<Exercise> exercises = <Exercise>[];
    try {
      exercises = await ref.read(workoutRepositoryProvider).getExercises();
    } on Object catch (_) {}

    final List<ScheduleDay> schedule = await loadSchedule(storage);
    final String start = await loadProgramStartDate(storage);

    if (!mounted) return;
    setState(() {
      _exercises = exercises;
      _schedule = _sanitize(schedule);
      _programStart = start;
      _loading = false;
    });
  }

  /// Guarantees exactly 7 days labelled Day 1..Day 7 with exercises on the
  /// training days (matching the RN sanitisation pass).
  List<ScheduleDay> _sanitize(List<ScheduleDay> schedule) {
    final List<ScheduleDay> fallback = buildInitialSchedule();
    if (schedule.length != 7) return fallback;

    for (int i = 0; i < 7; i++) {
      if (schedule[i].dayOfWeek != i || schedule[i].label != 'Day ${i + 1}') {
        return fallback;
      }
    }

    for (final int index in <int>[0, 2, 4]) {
      final ScheduleDay day = schedule[index];
      if (!day.isRestDay && day.exercises.isEmpty) return fallback;
    }
    return schedule;
  }

  Future<void> _persist() async {
    await saveSchedule(_storage, _schedule);
  }

  void _toggleExpanded(int index) {
    setState(() {
      _expandedIndex = _expandedIndex == index ? null : index;
    });
  }

  void _handleDayPress(int index) {
    if (_swapSourceIndex != null) {
      if (_swapSourceIndex == index) {
        setState(() => _swapSourceIndex = null);
        return;
      }
      final int source = _swapSourceIndex!;
      setState(() {
        final List<ScheduleDay> next = List<ScheduleDay>.from(_schedule);
        final ScheduleDay temp = next[source];
        next[source] = next[index];
        next[index] = temp;
        _schedule = List<ScheduleDay>.generate(
          next.length,
          (int i) => next[i].copyWith(
            dayOfWeek: i,
            label: 'Day ${i + 1}',
            fullLabel: 'Day ${i + 1}',
          ),
        );
        if (_expandedIndex == source) {
          _expandedIndex = index;
        } else if (_expandedIndex == index) {
          _expandedIndex = source;
        }
        _swapSourceIndex = null;
      });
      _persist();
      return;
    }
    _toggleExpanded(index);
  }

  void _toggleDayType(int index) {
    final ScheduleDay day = _schedule[index];
    setState(() {
      _schedule = List<ScheduleDay>.generate(_schedule.length, (int i) {
        if (i != index) return _schedule[i];
        if (day.isRestDay) {
          return day.copyWith(
            isRestDay: false,
            focus: 'Push',
            color: '#16A34A',
            exercises: List<ScheduleExercise>.from(pushExercises),
          );
        }
        return day.copyWith(
          isRestDay: true,
          focus: 'Rest',
          color: '#3B82F6',
          exercises: <ScheduleExercise>[],
        );
      });
    });
    _persist();
  }

  void _applyTemplate(int index, String template) {
    final List<ScheduleExercise>? exercises = premadeTemplates[template];
    if (exercises == null) return;
    setState(() {
      _schedule = List<ScheduleDay>.generate(_schedule.length, (int i) {
        if (i != index) return _schedule[i];
        return _schedule[i].copyWith(
          exercises: List<ScheduleExercise>.from(exercises),
          isRestDay: false,
          focus: template,
          color: '#16A34A',
        );
      });
      _expandedIndex = null;
    });
    _persist();
  }

  void _removeExercise(int dayIndex, int exerciseIndex) {
    setState(() {
      final ScheduleDay day = _schedule[dayIndex];
      final List<ScheduleExercise> next =
          List<ScheduleExercise>.from(day.exercises)..removeAt(exerciseIndex);
      _schedule = List<ScheduleDay>.generate(_schedule.length, (int i) {
        if (i != dayIndex) return _schedule[i];
        return day.copyWith(exercises: next);
      });
    });
    _persist();
  }

  Future<void> _openPicker(int dayIndex) async {
    final ScheduleDay day = _schedule[dayIndex];
    final Exercise? picked = await showExercisePicker(
      context: context,
      exercises: _exercises,
      title: day.isRestDay ? 'Add Light Activity' : 'Add Exercise',
      lightActivitiesOnly: day.isRestDay,
      onCreateExercise: (String name) async {
        final Exercise created = await ref
            .read(workoutRepositoryProvider)
            .createExercise(name: name);
        if (mounted) {
          setState(() {
            if (!_exercises.any((Exercise e) => e.id == created.id)) {
              _exercises = <Exercise>[..._exercises, created];
            }
          });
        }
        return created;
      },
    );
    if (picked == null) return;

    final bool isCardio =
        picked.muscleGroup == 'cardio' || isLightActivity(picked.name);
    final bool minutesMode = day.isRestDay || isCardio;
    final int sets = minutesMode ? 1 : 3;
    final int reps = minutesMode ? 20 : 10;

    final int newIndex = day.exercises.length;
    setState(() {
      final List<ScheduleExercise> next = <ScheduleExercise>[
        ...day.exercises,
        ScheduleExercise(
          exerciseId: picked.id,
          name: picked.name,
          sets: sets,
          reps: reps,
          orderIndex: newIndex,
          repsDisplay: minutesMode ? '$reps mins' : null,
          muscleGroup: picked.muscleGroup,
          equipment: picked.equipment,
        ),
      ];
      _schedule = List<ScheduleDay>.generate(_schedule.length, (int i) {
        if (i != dayIndex) return _schedule[i];
        return day.copyWith(exercises: next);
      });
    });
    await _persist();
    if (!mounted) return;
    _openSetsReps(dayIndex, newIndex);
  }

  void _openSetsReps(int dayIndex, int exerciseIndex) {
    final ScheduleDay day = _schedule[dayIndex];
    final ScheduleExercise exercise = day.exercises[exerciseIndex];
    final bool minutesMode = exercise.repsDisplay != null ||
        exercise.muscleGroup == 'cardio' ||
        day.isRestDay;

    showSetsRepsSheet(
      context: context,
      exerciseName: exercise.name,
      sets: exercise.sets,
      reps: exercise.reps,
      isMinutesMode: minutesMode,
      onChange: (int sets, int reps) {
        setState(() {
          final List<ScheduleExercise> next =
              List<ScheduleExercise>.from(day.exercises);
          next[exerciseIndex] = exercise.copyWith(
            sets: sets,
            reps: reps,
            repsDisplay: minutesMode ? '$reps mins' : null,
            clearRepsDisplay: !minutesMode,
          );
          _schedule = List<ScheduleDay>.generate(_schedule.length, (int i) {
            if (i != dayIndex) return _schedule[i];
            return day.copyWith(exercises: next);
          });
        });
        _persist();
      },
    );
  }

  Future<void> _logWorkout(int dayIndex) async {
    if (dayIndex != _currentDayIndex) {
      await infoDialog(context, title: "Only today's day can be logged");
      return;
    }
    final ScheduleDay day = _schedule[dayIndex];
    if (day.exercises.isEmpty) {
      await infoDialog(context,
          title: 'Add at least one exercise before logging');
      return;
    }

    try {
      await ref.read(workoutRepositoryProvider).createWorkout(
            name: day.focus.isEmpty ? day.fullLabel : day.focus,
            date: today(),
            exercises: day.exercises.map((ScheduleExercise ex) {
              final bool minutesMode = ex.repsDisplay != null;
              final int reps = minutesMode
                  ? (int.tryParse(
                          ex.repsDisplay!.replaceAll(RegExp(r'\D'), '')) ??
                      ex.reps)
                  : ex.reps;
              final int setCount = minutesMode ? 1 : ex.sets;
              return <String, dynamic>{
                'exercise_id': ex.exerciseId,
                'sets': List<Map<String, dynamic>>.generate(
                  setCount,
                  (int _) => <String, dynamic>{'reps': reps, 'weight_kg': 0},
                ),
              };
            }).toList(),
          );
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text(
              day.isRestDay ? 'Rest activity logged!' : 'Workout logged!',
            ),
          ),
        );
      }
    } on Object catch (_) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(
            content: Text('Failed to log workout. Please try again.'),
          ),
        );
      }
    }
  }

  Future<void> _resetSchedule() async {
    final bool confirmed = await confirmDialog(
      context,
      title: 'Reset Schedule to Default?',
      message: 'This will replace your current 7-day schedule with the premade '
          'Push/Legs/Pull + 4 Rest Days. Your custom days will be lost.',
      confirmLabel: 'Reset',
    );
    if (!confirmed) return;

    setState(() {
      _schedule = buildInitialSchedule();
      _expandedIndex = null;
      _swapSourceIndex = null;
    });
    await _persist();
  }

  @override
  Widget build(BuildContext context) {
    if (_loading) {
      return const PageScaffold(
          scrollable: false, child: SkeletonList(height: 92));
    }

    final bool hasCustomDays = _schedule.any((ScheduleDay day) => day.isCustom);

    return PageScaffold(
      scrollable: false,
      title: 'Workouts',
      actions: <Widget>[
        if (hasCustomDays)
          HeaderIconButton(
            icon: Icons.refresh,
            color: AppColors.destructive,
            onTap: _resetSchedule,
          ),
      ],
      child: Column(
        children: <Widget>[
          if (_swapSourceIndex != null)
            Container(
              padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 10),
              decoration: const BoxDecoration(
                color: AppColors.surface,
                border: Border(bottom: BorderSide(color: AppColors.border)),
              ),
              child: Row(
                children: <Widget>[
                  Expanded(
                    child: Text.rich(
                      TextSpan(
                        text: 'Tap another day to swap with ',
                        style: const TextStyle(
                          fontSize: 14,
                          color: AppColors.textPrimary,
                        ),
                        children: <InlineSpan>[
                          TextSpan(
                            text: _schedule[_swapSourceIndex!].focus,
                            style: const TextStyle(
                              fontWeight: FontWeight.w700,
                              color: AppColors.restDay,
                            ),
                          ),
                        ],
                      ),
                    ),
                  ),
                  TextButton(
                    onPressed: () => setState(() => _swapSourceIndex = null),
                    child: const Text('Cancel'),
                  ),
                ],
              ),
            ),
          Expanded(
            child: ListView(
              padding: const EdgeInsets.fromLTRB(16, 4, 16, 24),
              children: <Widget>[
                LayoutBuilder(
                  builder: (BuildContext context, BoxConstraints constraints) {
                    final bool twoColumns = MediaQuery.sizeOf(context).width >=
                        AppLayout.desktopBreakpoint;
                    final double itemWidth = twoColumns
                        ? (constraints.maxWidth - 16) / 2
                        : constraints.maxWidth;
                    return Wrap(
                      spacing: 12,
                      runSpacing: 12,
                      alignment: WrapAlignment.spaceBetween,
                      children: <Widget>[
                        for (int index = 0; index < _schedule.length; index++)
                          ConstrainedBox(
                            constraints: BoxConstraints(maxWidth: itemWidth),
                            child: ScheduleDayCard(
                              day: _schedule[index],
                              index: index,
                              isExpanded: _expandedIndex == index,
                              isCurrentDay: index == _currentDayIndex,
                              isSwapSource: _swapSourceIndex == index,
                              onHeaderTap: () => _handleDayPress(index),
                              onHeaderLongPress: () =>
                                  setState(() => _swapSourceIndex = index),
                              onToggleDayType: () => _toggleDayType(index),
                              onEditExercise: (int exerciseIndex) =>
                                  _openSetsReps(index, exerciseIndex),
                              onRemoveExercise: (int exerciseIndex) =>
                                  _removeExercise(index, exerciseIndex),
                              onAdd: () => _openPicker(index),
                              onApplyTemplate: (String template) =>
                                  _applyTemplate(index, template),
                              onLog: () => _logWorkout(index),
                            ),
                          ),
                      ],
                    );
                  },
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}
