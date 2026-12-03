/**
 * Seeded exercises (~30 common exercises).
 * Matches seed.sql - keep in sync!
 */

import type { Exercise } from '../types';

export const SEEDED_EXERCISES: Omit<Exercise, 'id'>[] = [
  // CHEST
  { name: 'Bench Press (Barbell)', muscle_group: 'chest', equipment: 'barbell' },
  { name: 'Incline Dumbbell Press', muscle_group: 'chest', equipment: 'dumbbell' },
  { name: 'Push-Ups', muscle_group: 'chest', equipment: 'bodyweight' },
  { name: 'Chest Fly (Dumbbell)', muscle_group: 'chest', equipment: 'dumbbell' },
  { name: 'Dips (Chest Focus)', muscle_group: 'chest', equipment: 'bodyweight' },
  { name: 'Dumbbell Floor Press', muscle_group: 'chest', equipment: 'dumbbell' },

  // BACK
  { name: 'Pull-Ups', muscle_group: 'back', equipment: 'bodyweight' },
  { name: 'Lat Pulldown', muscle_group: 'back', equipment: 'machine' },
  { name: 'Barbell Row', muscle_group: 'back', equipment: 'barbell' },
  { name: 'Single-Arm Dumbbell Row', muscle_group: 'back', equipment: 'dumbbell' },
  { name: 'Dumbbell Rows', muscle_group: 'back', equipment: 'dumbbell' },
  { name: 'Seated Cable Row', muscle_group: 'back', equipment: 'cable' },

  // LEGS
  { name: 'Back Squat (Barbell)', muscle_group: 'legs', equipment: 'barbell' },
  { name: 'Romanian Deadlift', muscle_group: 'legs', equipment: 'barbell' },
  { name: 'Dumbbell Romanian Deadlifts', muscle_group: 'legs', equipment: 'dumbbell' },
  { name: 'Leg Press', muscle_group: 'legs', equipment: 'machine' },
  { name: 'Walking Lunges', muscle_group: 'legs', equipment: 'dumbbell' },
  { name: 'Leg Curls (Machine)', muscle_group: 'legs', equipment: 'machine' },
  { name: 'Goblet Squats', muscle_group: 'legs', equipment: 'dumbbell' },
  { name: 'Bulgarian Split Squats', muscle_group: 'legs', equipment: 'dumbbell' },
  { name: 'Single-Leg Calf Raises', muscle_group: 'legs', equipment: 'dumbbell' },

  // SHOULDERS
  { name: 'Overhead Press (Barbell)', muscle_group: 'shoulders', equipment: 'barbell' },
  { name: 'Overhead Dumbbell Press', muscle_group: 'shoulders', equipment: 'dumbbell' },
  { name: 'Lateral Raises (Dumbbell)', muscle_group: 'shoulders', equipment: 'dumbbell' },
  { name: 'Face Pulls', muscle_group: 'shoulders', equipment: 'cable' },
  { name: 'Rear Delt Raises', muscle_group: 'shoulders', equipment: 'dumbbell' },

  // ARMS
  { name: 'Bicep Curls (Dumbbell)', muscle_group: 'arms', equipment: 'dumbbell' },
  { name: 'Dumbbell Curls', muscle_group: 'arms', equipment: 'dumbbell' },
  { name: 'Tricep Pushdowns', muscle_group: 'arms', equipment: 'cable' },
  { name: 'Overhead Triceps Extension', muscle_group: 'arms', equipment: 'dumbbell' },
  { name: 'Hammer Curls', muscle_group: 'arms', equipment: 'dumbbell' },

  // CORE
  { name: 'Plank', muscle_group: 'core', equipment: 'bodyweight' },
  { name: 'Hanging Leg Raises', muscle_group: 'core', equipment: 'bodyweight' },
  { name: 'Russian Twists', muscle_group: 'core', equipment: 'bodyweight' },
];

export const MUSCLE_GROUPS = [
  'chest',
  'back',
  'legs',
  'shoulders',
  'arms',
  'core',
  'cardio',
] as const;

export const EQUIPMENT_TYPES = [
  'barbell',
  'dumbbell',
  'machine',
  'cable',
  'bodyweight',
  'kettlebell',
  'band',
] as const;