/**
 * Weekly workout schedule preset.
 * Exercises reference SEEDED_EXERCISES from exercises.ts by name.
 * Matches seed.sql data and premade.md exactly.
 */

import type { ScheduleDay, ScheduleExercise } from '../types';
import { SEEDED_EXERCISES } from './exercises';

// Helper to find exercise ID by name from seeded data (1-based index matching seed.sql)
const findExerciseId = (name: string): number => {
  const index = SEEDED_EXERCISES.findIndex(
    (e) => e.name.toLowerCase() === name.toLowerCase()
  );
  if (index === -1) {
    console.warn(`Exercise not found in seeded data: "${name}"`);
    return -1;
  }
  return index + 1; // IDs are 1-based in seed.sql
};

// Helper to get exercise details by name
const getExerciseDetails = (name: string) => {
  const ex = SEEDED_EXERCISES.find(
    (e) => e.name.toLowerCase() === name.toLowerCase()
  );
  return ex || { muscle_group: 'other', equipment: 'bodyweight' };
};

// Convert to full ScheduleExercise with IDs, details, and repsDisplay for badge text
const withIds = (exercises: Array<Omit<ScheduleExercise, 'exerciseId'> & { repsDisplay?: string }>): ScheduleExercise[] =>
  exercises.map((ex) => {
    const details = getExerciseDetails(ex.name);
    const { repsDisplay, ...rest } = ex;
    return {
      ...rest,
      exerciseId: findExerciseId(ex.name),
      muscleGroup: details.muscle_group,
      equipment: details.equipment,
      repsDisplay,
    };
  });

// ============================================
// PREMADE.MD EXACT EXERCISES
// Day 1 - Push, Day 3 - Legs, Day 5 - Pull
// ============================================

// Day 1 — Push
const PUSH_EXERCISES = withIds([
  { name: 'Dumbbell Floor Press', sets: 3, reps: 9, repsDisplay: '8–10', orderIndex: 0 },
  { name: 'Overhead Dumbbell Press', sets: 3, reps: 7, repsDisplay: '6–8', orderIndex: 1 },
  { name: 'Lateral Raises (Dumbbell)', sets: 3, reps: 9, repsDisplay: '8–10', orderIndex: 2 },
  { name: 'Overhead Triceps Extension', sets: 3, reps: 11, repsDisplay: '10–12', orderIndex: 3 },
]);

// Day 3 — Legs
const LEGS_EXERCISES = withIds([
  { name: 'Goblet Squats', sets: 3, reps: 10, repsDisplay: '8–12', orderIndex: 0 },
  { name: 'Bulgarian Split Squats', sets: 3, reps: 9, repsDisplay: '8–10 per leg', orderIndex: 1 },
  { name: 'Dumbbell Romanian Deadlifts', sets: 3, reps: 9, repsDisplay: '8–10', orderIndex: 2 },
  { name: 'Single-Leg Calf Raises', sets: 2, reps: 13, repsDisplay: '12–15 per leg', orderIndex: 3 },
]);

// Day 5 — Pull
const PULL_EXERCISES = withIds([
  { name: 'Pull-Ups', sets: 3, reps: 7, repsDisplay: '6–8', orderIndex: 0 },
  { name: 'Dumbbell Rows', sets: 3, reps: 7, repsDisplay: '6–8 per arm', orderIndex: 1 },
  { name: 'Rear Delt Raises', sets: 3, reps: 11, repsDisplay: '10–12', orderIndex: 2 },
  { name: 'Dumbbell Curls', sets: 2, reps: 11, repsDisplay: '10–12', orderIndex: 3 },
]);

// ============================================
// INITIAL 7-DAY SCHEDULE (Day 1 = index 0)
// ============================================

export const INITIAL_SCHEDULE: ScheduleDay[] = [
  // Day 1: Push
  {
    dayOfWeek: 0,
    label: 'Day 1',
    fullLabel: 'Day 1',
    focus: 'Push',
    isRestDay: false,
    color: '#16A34A', // workout green
    exercises: PUSH_EXERCISES,
    isCustom: false,
  },
  // Day 2: Rest
  {
    dayOfWeek: 1,
    label: 'Day 2',
    fullLabel: 'Day 2',
    focus: 'Rest',
    isRestDay: true,
    color: '#3B82F6', // rest blue
    exercises: [],
    isCustom: false,
  },
  // Day 3: Legs
  {
    dayOfWeek: 2,
    label: 'Day 3',
    fullLabel: 'Day 3',
    focus: 'Legs',
    isRestDay: false,
    color: '#16A34A', // workout green
    exercises: LEGS_EXERCISES,
    isCustom: false,
  },
  // Day 4: Rest
  {
    dayOfWeek: 3,
    label: 'Day 4',
    fullLabel: 'Day 4',
    focus: 'Rest',
    isRestDay: true,
    color: '#3B82F6', // rest blue
    exercises: [],
    isCustom: false,
  },
  // Day 5: Pull
  {
    dayOfWeek: 4,
    label: 'Day 5',
    fullLabel: 'Day 5',
    focus: 'Pull',
    isRestDay: false,
    color: '#16A34A', // workout green
    exercises: PULL_EXERCISES,
    isCustom: false,
  },
  // Day 6: Rest
  {
    dayOfWeek: 5,
    label: 'Day 6',
    fullLabel: 'Day 6',
    focus: 'Rest',
    isRestDay: true,
    color: '#3B82F6', // rest blue
    exercises: [],
    isCustom: false,
  },
  // Day 7: Rest
  {
    dayOfWeek: 6,
    label: 'Day 7',
    fullLabel: 'Day 7',
    focus: 'Rest',
    isRestDay: true,
    color: '#3B82F6', // rest blue
    exercises: [],
    isCustom: false,
  },
];

// ============================================
// HELPERS
// ============================================

export const DAY_LABELS = ['Day 1', 'Day 2', 'Day 3', 'Day 4', 'Day 5', 'Day 6', 'Day 7'];
export const DAY_FULL_LABELS = ['Day 1', 'Day 2', 'Day 3', 'Day 4', 'Day 5', 'Day 6', 'Day 7'];

// Premade template names for quick-apply buttons
export const PREMADE_TEMPLATES = {
  Push: PUSH_EXERCISES,
  Legs: LEGS_EXERCISES,
  Pull: PULL_EXERCISES,
} as const;

// Light activities suitable for rest days (cardio, mobility, stretching)
export const REST_DAY_ACTIVITIES = [
  'Walking',
  'Light Jog',
  'Cycling',
  'Swimming',
  'Yoga',
  'Stretching',
  'Mobility Flow',
  'Foam Rolling',
];

// Check if an exercise is a "light activity" suitable for rest days
export const isLightActivity = (exerciseName: string): boolean => {
  const lower = exerciseName.toLowerCase();
  return (
    lower.includes('walk') ||
    lower.includes('jog') ||
    lower.includes('cycl') ||
    lower.includes('swim') ||
    lower.includes('yoga') ||
    lower.includes('stretch') ||
    lower.includes('mobilit') ||
    lower.includes('foam roll')
  );
};