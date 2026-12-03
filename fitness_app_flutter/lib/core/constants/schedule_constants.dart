/// Local weekly workout schedule preset, mirroring
/// `mobile/src/constants/schedule.ts`.
///
/// Exercise IDs are the 1-based seed IDs used by the React Native app.
library;

import '../../data/models/workout.dart';

/// Seeded exercise catalogue (matches `mobile/src/constants/exercises.ts`).
/// Kept locally so the schedule renders instantly, before the API responds.
const List<Exercise> seededExercises = <Exercise>[
  Exercise(
      id: 1,
      name: 'Bench Press (Barbell)',
      muscleGroup: 'chest',
      equipment: 'barbell'),
  Exercise(
      id: 2,
      name: 'Incline Dumbbell Press',
      muscleGroup: 'chest',
      equipment: 'dumbbell'),
  Exercise(
      id: 3, name: 'Push-Ups', muscleGroup: 'chest', equipment: 'bodyweight'),
  Exercise(
      id: 4,
      name: 'Chest Fly (Dumbbell)',
      muscleGroup: 'chest',
      equipment: 'dumbbell'),
  Exercise(
      id: 5,
      name: 'Dips (Chest Focus)',
      muscleGroup: 'chest',
      equipment: 'bodyweight'),
  Exercise(
      id: 6,
      name: 'Dumbbell Floor Press',
      muscleGroup: 'chest',
      equipment: 'dumbbell'),
  Exercise(
      id: 7, name: 'Pull-Ups', muscleGroup: 'back', equipment: 'bodyweight'),
  Exercise(
      id: 8, name: 'Lat Pulldown', muscleGroup: 'back', equipment: 'machine'),
  Exercise(
      id: 9, name: 'Barbell Row', muscleGroup: 'back', equipment: 'barbell'),
  Exercise(
      id: 10,
      name: 'Single-Arm Dumbbell Row',
      muscleGroup: 'back',
      equipment: 'dumbbell'),
  Exercise(
      id: 11,
      name: 'Dumbbell Rows',
      muscleGroup: 'back',
      equipment: 'dumbbell'),
  Exercise(
      id: 12,
      name: 'Seated Cable Row',
      muscleGroup: 'back',
      equipment: 'cable'),
  Exercise(
      id: 13,
      name: 'Back Squat (Barbell)',
      muscleGroup: 'legs',
      equipment: 'barbell'),
  Exercise(
      id: 14,
      name: 'Romanian Deadlift',
      muscleGroup: 'legs',
      equipment: 'barbell'),
  Exercise(
      id: 15,
      name: 'Dumbbell Romanian Deadlifts',
      muscleGroup: 'legs',
      equipment: 'dumbbell'),
  Exercise(
      id: 16, name: 'Leg Press', muscleGroup: 'legs', equipment: 'machine'),
  Exercise(
      id: 17,
      name: 'Walking Lunges',
      muscleGroup: 'legs',
      equipment: 'dumbbell'),
  Exercise(
      id: 18,
      name: 'Leg Curls (Machine)',
      muscleGroup: 'legs',
      equipment: 'machine'),
  Exercise(
      id: 19,
      name: 'Goblet Squats',
      muscleGroup: 'legs',
      equipment: 'dumbbell'),
  Exercise(
      id: 20,
      name: 'Bulgarian Split Squats',
      muscleGroup: 'legs',
      equipment: 'dumbbell'),
  Exercise(
      id: 21,
      name: 'Single-Leg Calf Raises',
      muscleGroup: 'legs',
      equipment: 'dumbbell'),
  Exercise(
      id: 22,
      name: 'Overhead Press (Barbell)',
      muscleGroup: 'shoulders',
      equipment: 'barbell'),
  Exercise(
      id: 23,
      name: 'Overhead Dumbbell Press',
      muscleGroup: 'shoulders',
      equipment: 'dumbbell'),
  Exercise(
      id: 24,
      name: 'Lateral Raises (Dumbbell)',
      muscleGroup: 'shoulders',
      equipment: 'dumbbell'),
  Exercise(
      id: 25, name: 'Face Pulls', muscleGroup: 'shoulders', equipment: 'cable'),
  Exercise(
      id: 26,
      name: 'Rear Delt Raises',
      muscleGroup: 'shoulders',
      equipment: 'dumbbell'),
  Exercise(
      id: 27,
      name: 'Bicep Curls (Dumbbell)',
      muscleGroup: 'arms',
      equipment: 'dumbbell'),
  Exercise(
      id: 28,
      name: 'Dumbbell Curls',
      muscleGroup: 'arms',
      equipment: 'dumbbell'),
  Exercise(
      id: 29,
      name: 'Tricep Pushdowns',
      muscleGroup: 'arms',
      equipment: 'cable'),
  Exercise(
      id: 30,
      name: 'Overhead Triceps Extension',
      muscleGroup: 'arms',
      equipment: 'dumbbell'),
  Exercise(
      id: 31, name: 'Hammer Curls', muscleGroup: 'arms', equipment: 'dumbbell'),
  Exercise(id: 32, name: 'Plank', muscleGroup: 'core', equipment: 'bodyweight'),
  Exercise(
      id: 33,
      name: 'Hanging Leg Raises',
      muscleGroup: 'core',
      equipment: 'bodyweight'),
  Exercise(
      id: 34,
      name: 'Russian Twists',
      muscleGroup: 'core',
      equipment: 'bodyweight'),
];

// ---------------------------------------------------------------------------
// PREMADE TEMPLATES — Day 1 Push, Day 3 Legs, Day 5 Pull
// ---------------------------------------------------------------------------
const List<ScheduleExercise> pushExercises = <ScheduleExercise>[
  ScheduleExercise(
      exerciseId: 6,
      name: 'Dumbbell Floor Press',
      sets: 3,
      reps: 9,
      repsDisplay: '8–10',
      muscleGroup: 'chest',
      equipment: 'dumbbell',
      orderIndex: 0),
  ScheduleExercise(
      exerciseId: 23,
      name: 'Overhead Dumbbell Press',
      sets: 3,
      reps: 7,
      repsDisplay: '6–8',
      muscleGroup: 'shoulders',
      equipment: 'dumbbell',
      orderIndex: 1),
  ScheduleExercise(
      exerciseId: 24,
      name: 'Lateral Raises (Dumbbell)',
      sets: 3,
      reps: 9,
      repsDisplay: '8–10',
      muscleGroup: 'shoulders',
      equipment: 'dumbbell',
      orderIndex: 2),
  ScheduleExercise(
      exerciseId: 30,
      name: 'Overhead Triceps Extension',
      sets: 3,
      reps: 11,
      repsDisplay: '10–12',
      muscleGroup: 'arms',
      equipment: 'dumbbell',
      orderIndex: 3),
];

const List<ScheduleExercise> legsExercises = <ScheduleExercise>[
  ScheduleExercise(
      exerciseId: 19,
      name: 'Goblet Squats',
      sets: 3,
      reps: 10,
      repsDisplay: '8–12',
      muscleGroup: 'legs',
      equipment: 'dumbbell',
      orderIndex: 0),
  ScheduleExercise(
      exerciseId: 20,
      name: 'Bulgarian Split Squats',
      sets: 3,
      reps: 9,
      repsDisplay: '8–10 per leg',
      muscleGroup: 'legs',
      equipment: 'dumbbell',
      orderIndex: 1),
  ScheduleExercise(
      exerciseId: 15,
      name: 'Dumbbell Romanian Deadlifts',
      sets: 3,
      reps: 9,
      repsDisplay: '8–10',
      muscleGroup: 'legs',
      equipment: 'dumbbell',
      orderIndex: 2),
  ScheduleExercise(
      exerciseId: 21,
      name: 'Single-Leg Calf Raises',
      sets: 2,
      reps: 13,
      repsDisplay: '12–15 per leg',
      muscleGroup: 'legs',
      equipment: 'dumbbell',
      orderIndex: 3),
];

const List<ScheduleExercise> pullExercises = <ScheduleExercise>[
  ScheduleExercise(
      exerciseId: 7,
      name: 'Pull-Ups',
      sets: 3,
      reps: 7,
      repsDisplay: '6–8',
      muscleGroup: 'back',
      equipment: 'bodyweight',
      orderIndex: 0),
  ScheduleExercise(
      exerciseId: 11,
      name: 'Dumbbell Rows',
      sets: 3,
      reps: 7,
      repsDisplay: '6–8 per arm',
      muscleGroup: 'back',
      equipment: 'dumbbell',
      orderIndex: 1),
  ScheduleExercise(
      exerciseId: 26,
      name: 'Rear Delt Raises',
      sets: 3,
      reps: 11,
      repsDisplay: '10–12',
      muscleGroup: 'shoulders',
      equipment: 'dumbbell',
      orderIndex: 2),
  ScheduleExercise(
      exerciseId: 28,
      name: 'Dumbbell Curls',
      sets: 2,
      reps: 11,
      repsDisplay: '10–12',
      muscleGroup: 'arms',
      equipment: 'dumbbell',
      orderIndex: 3),
];

/// Premade templates available on the "Quick Apply" row.
const Map<String, List<ScheduleExercise>> premadeTemplates =
    <String, List<ScheduleExercise>>{
  'Push': pushExercises,
  'Legs': legsExercises,
  'Pull': pullExercises,
};

/// Default 7-day schedule (Day 1 = index 0).
List<ScheduleDay> buildInitialSchedule() => <ScheduleDay>[
      const ScheduleDay(
        dayOfWeek: 0,
        label: 'Day 1',
        fullLabel: 'Day 1',
        focus: 'Push',
        isRestDay: false,
        color: '#16A34A',
        exercises: pushExercises,
      ),
      const ScheduleDay(
        dayOfWeek: 1,
        label: 'Day 2',
        fullLabel: 'Day 2',
        focus: 'Rest',
        isRestDay: true,
        color: '#3B82F6',
      ),
      const ScheduleDay(
        dayOfWeek: 2,
        label: 'Day 3',
        fullLabel: 'Day 3',
        focus: 'Legs',
        isRestDay: false,
        color: '#16A34A',
        exercises: legsExercises,
      ),
      const ScheduleDay(
        dayOfWeek: 3,
        label: 'Day 4',
        fullLabel: 'Day 4',
        focus: 'Rest',
        isRestDay: true,
        color: '#3B82F6',
      ),
      const ScheduleDay(
        dayOfWeek: 4,
        label: 'Day 5',
        fullLabel: 'Day 5',
        focus: 'Pull',
        isRestDay: false,
        color: '#16A34A',
        exercises: pullExercises,
      ),
      const ScheduleDay(
        dayOfWeek: 5,
        label: 'Day 6',
        fullLabel: 'Day 6',
        focus: 'Rest',
        isRestDay: true,
        color: '#3B82F6',
      ),
      const ScheduleDay(
        dayOfWeek: 6,
        label: 'Day 7',
        fullLabel: 'Day 7',
        focus: 'Rest',
        isRestDay: true,
        color: '#3B82F6',
      ),
    ];
