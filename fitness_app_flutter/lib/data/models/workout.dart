/// Workout and exercise models with Freezed for immutability and JSON serialization.
library;

import 'package:freezed_annotation/freezed_annotation.dart';

part 'workout.freezed.dart';
part 'workout.g.dart';

@freezed
abstract class Exercise with _$Exercise {
  const factory Exercise({
    required int id,
    required String name,
    String? muscleGroup,
    String? equipment,
    @Default(false) bool isBodyweight,
  }) = _Exercise;

  factory Exercise.fromJson(Map<String, dynamic> json) => _$ExerciseFromJson(json);
}

@freezed
abstract class Workout with _$Workout {
  const factory Workout({
    required int id,
    required int userId,
    required String date, required String createdAt, String? name,
    int? durationMinutes,
    String? notes,
    // Joined
    List<WorkoutExercise>? exercises,
  }) = _Workout;

  factory Workout.fromJson(Map<String, dynamic> json) => _$WorkoutFromJson(json);
}

@freezed
abstract class WorkoutExercise with _$WorkoutExercise {
  const factory WorkoutExercise({
    required int id,
    required int workoutId,
    required int exerciseId,
    required int orderIndex,
    // Joined (from API: exercise_name, muscle_group, equipment come directly on workout_exercises rows)
    String? exerciseName,
    String? muscleGroup,
    String? equipment,
    // Legacy nested object (for compatibility)
    Exercise? exercise,
    List<WorkoutSet>? sets,
  }) = _WorkoutExercise;

  factory WorkoutExercise.fromJson(Map<String, dynamic> json) => _$WorkoutExerciseFromJson(json);
}

@freezed
abstract class WorkoutSet with _$WorkoutSet {
  const factory WorkoutSet({
    required int id,
    required int workoutExerciseId,
    required int setNumber,
    required int reps,
    required double weightKg,
    required bool isCompleted,
    @Default(0) int rir,
  }) = _WorkoutSet;

  factory WorkoutSet.fromJson(Map<String, dynamic> json) => _$WorkoutSetFromJson(json);
}

/// Create workout request
@freezed
abstract class CreateWorkoutRequest with _$CreateWorkoutRequest {
  const factory CreateWorkoutRequest({
    required String date, required List<CreateWorkoutExercise> exercises, String? name,
    int? durationMinutes,
    String? notes,
  }) = _CreateWorkoutRequest;

  factory CreateWorkoutRequest.fromJson(Map<String, dynamic> json) => _$CreateWorkoutRequestFromJson(json);
}

@freezed
abstract class CreateWorkoutExercise with _$CreateWorkoutExercise {
  const factory CreateWorkoutExercise({
    required int exerciseId,
    required List<CreateWorkoutSet> sets,
  }) = _CreateWorkoutExercise;

  factory CreateWorkoutExercise.fromJson(Map<String, dynamic> json) => _$CreateWorkoutExerciseFromJson(json);
}

@freezed
abstract class CreateWorkoutSet with _$CreateWorkoutSet {
  const factory CreateWorkoutSet({
    required int reps,
    required double weightKg,
  }) = _CreateWorkoutSet;

  factory CreateWorkoutSet.fromJson(Map<String, dynamic> json) => _$CreateWorkoutSetFromJson(json);
}

/// Update workout request (same as create)
typedef UpdateWorkoutRequest = CreateWorkoutRequest;

/// Muscle groups and equipment types
const List<String> muscleGroups = <String>[
  'chest',
  'back',
  'legs',
  'shoulders',
  'arms',
  'core',
  'cardio',
];

const List<String> equipmentTypes = <String>[
  'barbell',
  'dumbbell',
  'machine',
  'cable',
  'bodyweight',
  'kettlebell',
  'band',
];

/// Schedule models for the 7-day workout plan
@freezed
abstract class ScheduleExercise with _$ScheduleExercise {
  const factory ScheduleExercise({
    required int exerciseId,
    required String name,
    required int sets,
    required int reps,
    required int orderIndex, String? repsDisplay, // e.g., "8–10 per leg" for badge display
    String? muscleGroup,
    String? equipment,
    @Default(false) bool isBodyweight,
  }) = _ScheduleExercise;

  factory ScheduleExercise.fromJson(Map<String, dynamic> json) => _$ScheduleExerciseFromJson(json);
}

@freezed
abstract class ScheduleDay with _$ScheduleDay {
  const factory ScheduleDay({
    required int dayOfWeek, // 0 = Sunday, 6 = Saturday
    required String label, // 'Day 1', 'Day 2', etc.
    required String fullLabel,
    required String focus, // 'Push', 'Legs', 'Pull', 'Rest'
    required bool isRestDay,
    required String color, // Hex color
    required List<ScheduleExercise> exercises,
    required bool isCustom,
  }) = _ScheduleDay;

  factory ScheduleDay.fromJson(Map<String, dynamic> json) => _$ScheduleDayFromJson(json);
}