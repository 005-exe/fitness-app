/// Workout-related state providers using Riverpod.
library;

import 'package:riverpod/riverpod.dart';
import 'package:riverpod_annotation/riverpod_annotation.dart';
import '../../core/storage/storage_service.dart';
import '../../data/models/workout.dart';
import '../../data/repositories/workout_repository.dart';
import '../../core/utils/date_utils.dart';
import '../../core/constants/storage_keys.dart';
import 'api_providers.dart';

part 'workout_providers.g.dart';

/// All exercises list (cached)
@riverpod
Future<List<Exercise>> exercisesList(Ref ref) async {
  final WorkoutRepository repository = ref.watch(workoutRepositoryProvider);
  return repository.getExercises();
}

/// 7-day schedule for the active program
@riverpod
Future<List<ScheduleDay>> weeklySchedule(Ref ref) async {
  final WorkoutRepository repository = ref.watch(workoutRepositoryProvider);
  return repository.getSchedule();
}

/// Program start date from storage
@riverpod
Future<String?> programStartDate(Ref ref) async {
  final StorageService storage = await ref.watch(storageInitProvider.future);
  return storage.getString(StorageKeys.programStartDate);
}

/// Current program day index (1-based, -1 if before start)
@riverpod
Future<int> currentProgramDay(Ref ref) async {
  final String? startDate = await ref.watch(programStartDateProvider.future);
  if (startDate == null) return -1;
  return computeProgramDayIndex(startDate);
}

/// Today's scheduled exercises (derived from schedule + program day)
@riverpod
Future<List<ScheduleExercise>> todaysSchedule(Ref ref) async {
  final List<ScheduleDay> schedule = await ref.watch(weeklyScheduleProvider.future);
  final int dayIndex = await ref.watch(currentProgramDayProvider.future);

  if (dayIndex < 1) return <ScheduleExercise>[];

  // Schedule days are 1-7, convert to 0-based index
  final int scheduleIndex = (dayIndex - 1) % 7;
  if (scheduleIndex >= schedule.length) return <ScheduleExercise>[];

  return schedule[scheduleIndex].exercises;
}

/// Today's completed exercise IDs (from local storage)
@riverpod
Future<Set<int>> todaysCompletedExercises(Ref ref) async {
  final StorageService storage = await ref.watch(storageInitProvider.future);
  final String date = today();
  final String key = '${StorageKeys.completedExercises}_$date';
  final String? jsonString = await storage.getString(key);
  if (jsonString == null || jsonString.isEmpty) return <int>{};
  // Simple parsing - in a real app you'd use proper JSON parsing
  return jsonString.split(',').map((String e) => int.tryParse(e.trim())).whereType<int>().toSet();
}

/// Selected exercise for logging modal
@riverpod
class SelectedExercise extends _$SelectedExercise {
  @override
  Exercise? build() => null;

  void select(Exercise exercise) => state = exercise;

  void clear() => state = null;
}

/// Sets/reps form state for selected exercise
@riverpod
class WorkoutSetsState extends _$WorkoutSetsState {
  @override
  List<WorkoutSet> build() => <WorkoutSet>[];

  void addSet() {
    final int newIndex = state.length + 1;
    state = <WorkoutSet>[...state, WorkoutSet(id: DateTime.now().millisecondsSinceEpoch, workoutExerciseId: 0, setNumber: newIndex, reps: 0, weightKg: 0, isCompleted: false)];
  }

  void removeSet(int index) {
    if (index >= 0 && index < state.length) {
      final List<WorkoutSet> sets = List<WorkoutSet>.from(state);
      sets.removeAt(index);
      // Renumber remaining sets
      for (int i = 0; i < sets.length; i++) {
        sets[i] = sets[i].copyWith(setNumber: i + 1);
      }
      state = sets;
    }
  }

  void updateReps(int index, int reps) {
    if (index >= 0 && index < state.length) {
      final List<WorkoutSet> sets = List<WorkoutSet>.from(state);
      sets[index] = sets[index].copyWith(reps: reps.clamp(0, 500));
      state = sets;
    }
  }

  void updateWeight(int index, double weight) {
    if (index >= 0 && index < state.length) {
      final List<WorkoutSet> sets = List<WorkoutSet>.from(state);
      sets[index] = sets[index].copyWith(weightKg: weight.clamp(0, 500));
      state = sets;
    }
  }

  void updateRir(int index, int rir) {
    if (index >= 0 && index < state.length) {
      final List<WorkoutSet> sets = List<WorkoutSet>.from(state);
      sets[index] = sets[index].copyWith(rir: rir.clamp(0, 20));
      state = sets;
    }
  }

  void resetForExercise(Exercise exercise) {
    // Default to 3 sets based on exercise type
    final int defaultSets = exercise.isBodyweight ? 3 : 4;
    state = List.generate(defaultSets, (int i) => WorkoutSet(
      id: DateTime.now().millisecondsSinceEpoch + i,
      workoutExerciseId: 0,
      setNumber: i + 1,
      reps: 0,
      weightKg: 0,
      isCompleted: false,
    ));
  }

  void clear() => state = <WorkoutSet>[];
}

/// Multi-select mode for exercises
@riverpod
class ExerciseSelectionMode extends _$ExerciseSelectionMode {
  @override
  Set<int> build() => <int>{};

  void toggle(int exerciseId) {
    state = <int>{...state};
    if (state.contains(exerciseId)) {
      state.remove(exerciseId);
    } else {
      state.add(exerciseId);
    }
  }

  void clear() => state = <int>{};
}

/// Selected date for workout history
@riverpod
class SelectedWorkoutDate extends _$SelectedWorkoutDate {
  @override
  String build() => today();

  void setDate(String date) => state = date;

  void setToday() => state = today();
}

/// Workout history for selected date
@riverpod
Future<List<Workout>> workoutHistory(Ref ref) async {
  final WorkoutRepository repository = ref.watch(workoutRepositoryProvider);
  final String date = ref.watch(selectedWorkoutDateProvider);
  return repository.getWorkouts(dateFrom: date, dateTo: date);
}

/// Loading state for mutations
@riverpod
class WorkoutMutationLoading extends _$WorkoutMutationLoading {
  @override
  bool build() => false;

  void setLoading(bool loading) => state = loading;
}

/// Custom exercise creation state
@riverpod
class CreateCustomExerciseState extends _$CreateCustomExerciseState {
  @override
  _CreateExerciseForm build() => const _CreateExerciseForm();

  void setName(String name) => state = state.copyWith(name: name);
  void setMuscleGroup(String muscleGroup) => state = state.copyWith(muscleGroup: muscleGroup);
  void setEquipmentType(String equipmentType) => state = state.copyWith(equipmentType: equipmentType);
  void setIsBodyweight(bool isBodyweight) => state = state.copyWith(isBodyweight: isBodyweight);
  void setInstructions(String instructions) => state = state.copyWith(instructions: instructions);
  void clear() => state = const _CreateExerciseForm();
}

/// Custom exercise creation loading
@riverpod
class CreateCustomExerciseLoading extends _$CreateCustomExerciseLoading {
  @override
  bool build() => false;

  void setLoading(bool loading) => state = loading;
}

/// Internal form state class
class _CreateExerciseForm {
  final String name;
  final String muscleGroup;
  final String equipmentType;
  final bool isBodyweight;
  final String instructions;

  const _CreateExerciseForm({
    this.name = '',
    this.muscleGroup = '',
    this.equipmentType = 'dumbbell',
    this.isBodyweight = false,
    this.instructions = '',
  });

  _CreateExerciseForm copyWith({
    String? name,
    String? muscleGroup,
    String? equipmentType,
    bool? isBodyweight,
    String? instructions,
  }) => _CreateExerciseForm(
      name: name ?? this.name,
      muscleGroup: muscleGroup ?? this.muscleGroup,
      equipmentType: equipmentType ?? this.equipmentType,
      isBodyweight: isBodyweight ?? this.isBodyweight,
      instructions: instructions ?? this.instructions,
    );
}