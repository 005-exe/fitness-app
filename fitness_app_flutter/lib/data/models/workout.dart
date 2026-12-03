/// Exercise, workout and local schedule models.
///
/// JSON field names mirror the REST payloads (snake_case).
library;

import 'parse.dart';

class Exercise {
  const Exercise({
    required this.id,
    required this.name,
    this.muscleGroup,
    this.equipment,
  });

  final int id;
  final String name;
  final String? muscleGroup;
  final String? equipment;

  factory Exercise.fromJson(Map<String, dynamic> json) => Exercise(
        id: parseInt(json['id']),
        name: parseString(json['name']),
        muscleGroup: parseStringOrNull(json['muscle_group']),
        equipment: parseStringOrNull(json['equipment']),
      );

  Map<String, dynamic> toJson() => <String, dynamic>{
        'id': id,
        'name': name,
        'muscle_group': muscleGroup,
        'equipment': equipment,
      };
}

class WorkoutSet {
  const WorkoutSet({
    required this.id,
    required this.workoutExerciseId,
    required this.setNumber,
    required this.reps,
    required this.weightKg,
    required this.isCompleted,
  });

  final int id;
  final int workoutExerciseId;
  final int setNumber;
  final int reps;
  final double weightKg;
  final bool isCompleted;

  factory WorkoutSet.fromJson(Map<String, dynamic> json) => WorkoutSet(
        id: parseInt(json['id']),
        workoutExerciseId: parseInt(json['workout_exercise_id']),
        setNumber: parseInt(json['set_number']),
        reps: parseInt(json['reps']),
        weightKg: parseDouble(json['weight_kg']),
        isCompleted: parseBool(json['is_completed'], fallback: true),
      );
}

class WorkoutExercise {
  const WorkoutExercise({
    required this.id,
    required this.workoutId,
    required this.exerciseId,
    required this.orderIndex,
    this.exerciseName,
    this.muscleGroup,
    this.equipment,
    this.sets = const <WorkoutSet>[],
  });

  final int id;
  final int workoutId;
  final int exerciseId;
  final int orderIndex;
  final String? exerciseName;
  final String? muscleGroup;
  final String? equipment;
  final List<WorkoutSet> sets;

  factory WorkoutExercise.fromJson(Map<String, dynamic> json) =>
      WorkoutExercise(
        id: parseInt(json['id']),
        workoutId: parseInt(json['workout_id']),
        exerciseId: parseInt(json['exercise_id']),
        orderIndex: parseInt(json['order_index']),
        exerciseName: parseStringOrNull(json['exercise_name']),
        muscleGroup: parseStringOrNull(json['muscle_group']),
        equipment: parseStringOrNull(json['equipment']),
        sets: parseList(json['sets'])
            .whereType<Map<dynamic, dynamic>>()
            .map((Map<dynamic, dynamic> e) => WorkoutSet.fromJson(parseMap(e)))
            .toList(),
      );
}

class Workout {
  const Workout({
    required this.id,
    required this.userId,
    required this.date,
    required this.createdAt,
    this.name,
    this.durationMinutes,
    this.notes,
    this.exercises = const <WorkoutExercise>[],
  });

  final int id;
  final int userId;
  final String date;
  final String createdAt;
  final String? name;
  final int? durationMinutes;
  final String? notes;
  final List<WorkoutExercise> exercises;

  int get totalSets => exercises.fold<int>(
        0,
        (int acc, WorkoutExercise ex) => acc + ex.sets.length,
      );

  factory Workout.fromJson(Map<String, dynamic> json) => Workout(
        id: parseInt(json['id']),
        userId: parseInt(json['user_id']),
        date: parseString(json['date']),
        createdAt: parseString(json['created_at']),
        name: parseStringOrNull(json['name']),
        durationMinutes: json['duration_minutes'] == null
            ? null
            : parseInt(json['duration_minutes']),
        notes: parseStringOrNull(json['notes']),
        exercises: parseList(json['exercises'])
            .whereType<Map<dynamic, dynamic>>()
            .map((Map<dynamic, dynamic> e) =>
                WorkoutExercise.fromJson(parseMap(e)))
            .toList(),
      );
}

// ---------------------------------------------------------------------------
// LOCAL SCHEDULE MODELS (persisted in SharedPreferences)
// ---------------------------------------------------------------------------

class ScheduleExercise {
  const ScheduleExercise({
    required this.exerciseId,
    required this.name,
    required this.sets,
    required this.reps,
    required this.orderIndex,
    this.repsDisplay,
    this.muscleGroup,
    this.equipment,
  });

  final int exerciseId;
  final String name;
  final int sets;
  final int reps;
  final int orderIndex;
  final String? repsDisplay;
  final String? muscleGroup;
  final String? equipment;

  ScheduleExercise copyWith({
    int? sets,
    int? reps,
    String? repsDisplay,
    bool clearRepsDisplay = false,
  }) =>
      ScheduleExercise(
        exerciseId: exerciseId,
        name: name,
        sets: sets ?? this.sets,
        reps: reps ?? this.reps,
        orderIndex: orderIndex,
        repsDisplay:
            clearRepsDisplay ? null : (repsDisplay ?? this.repsDisplay),
        muscleGroup: muscleGroup,
        equipment: equipment,
      );

  factory ScheduleExercise.fromJson(Map<String, dynamic> json) =>
      ScheduleExercise(
        exerciseId: parseInt(json['exerciseId']),
        name: parseString(json['name']),
        sets: parseInt(json['sets'], 3),
        reps: parseInt(json['reps'], 10),
        orderIndex: parseInt(json['orderIndex']),
        repsDisplay: parseStringOrNull(json['repsDisplay']),
        muscleGroup: parseStringOrNull(json['muscleGroup']),
        equipment: parseStringOrNull(json['equipment']),
      );

  Map<String, dynamic> toJson() => <String, dynamic>{
        'exerciseId': exerciseId,
        'name': name,
        'sets': sets,
        'reps': reps,
        'orderIndex': orderIndex,
        'repsDisplay': repsDisplay,
        'muscleGroup': muscleGroup,
        'equipment': equipment,
      };
}

class ScheduleDay {
  const ScheduleDay({
    required this.dayOfWeek,
    required this.label,
    required this.fullLabel,
    required this.focus,
    required this.isRestDay,
    required this.color,
    this.exercises = const <ScheduleExercise>[],
    this.isCustom = false,
  });

  final int dayOfWeek;
  final String label;
  final String fullLabel;
  final String focus;
  final bool isRestDay;
  final String color;
  final List<ScheduleExercise> exercises;
  final bool isCustom;

  ScheduleDay copyWith({
    int? dayOfWeek,
    String? label,
    String? fullLabel,
    String? focus,
    bool? isRestDay,
    String? color,
    List<ScheduleExercise>? exercises,
    bool? isCustom,
  }) =>
      ScheduleDay(
        dayOfWeek: dayOfWeek ?? this.dayOfWeek,
        label: label ?? this.label,
        fullLabel: fullLabel ?? this.fullLabel,
        focus: focus ?? this.focus,
        isRestDay: isRestDay ?? this.isRestDay,
        color: color ?? this.color,
        exercises: exercises ?? this.exercises,
        isCustom: isCustom ?? this.isCustom,
      );

  factory ScheduleDay.fromJson(Map<String, dynamic> json) => ScheduleDay(
        dayOfWeek: parseInt(json['dayOfWeek']),
        label: parseString(json['label']),
        fullLabel: parseString(json['fullLabel']),
        focus: parseString(json['focus']),
        isRestDay: parseBool(json['isRestDay']),
        color: parseString(json['color'], '#16A34A'),
        exercises: parseList(json['exercises'])
            .whereType<Map<dynamic, dynamic>>()
            .map((Map<dynamic, dynamic> e) =>
                ScheduleExercise.fromJson(parseMap(e)))
            .toList(),
        isCustom: parseBool(json['isCustom']),
      );

  Map<String, dynamic> toJson() => <String, dynamic>{
        'dayOfWeek': dayOfWeek,
        'label': label,
        'fullLabel': fullLabel,
        'focus': focus,
        'isRestDay': isRestDay,
        'color': color,
        'exercises': exercises.map((ScheduleExercise e) => e.toJson()).toList(),
        'isCustom': isCustom,
      };
}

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
