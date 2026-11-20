/**
 * Core TypeScript types for the fitness app.
 * Shared between mobile and server (duplicated for simplicity in 1-week timeline).
 */

// ============================================
// FOOD & NUTRITION
// ============================================

export interface Food {
  id: number;
  name: string;
  calories_per_100g: number;
  protein_per_100g: number;
  carbs_per_100g: number;
  fat_per_100g: number;
  category?: string; // e.g., 'meat', 'grain', 'vegetable', 'fruit', 'dairy'
}

export interface FoodLog {
  id: number;
  user_id: number;
  food_id: number;
  quantity_grams: number;
  meal_type: MealType;
  logged_date: string; // ISO date string: 'YYYY-MM-DD'
  created_at: string;
  // Joined fields (from API response)
  food?: Food;
  calories?: number;
  protein?: number;
  carbs?: number;
  fat?: number;
}

export type MealType = 'breakfast' | 'lunch' | 'dinner' | 'snack';

export const MEAL_TYPES: MealType[] = ['breakfast', 'lunch', 'dinner', 'snack'];

export interface DailySummary {
  date: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  goals: DailyGoals;
  byMeal: Record<MealType, FoodLog[]>;
}

export interface DailyGoals {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}

// ============================================
// RECIPES
// ============================================

export interface Recipe {
  id: number;
  name: string;
  description?: string;
  servings: number;
  instructions: string;
  created_by: number; // user_id, 0 = seeded/system
  created_at: string;
  // Computed/joined fields
  total_calories?: number;
  total_protein?: number;
  total_carbs?: number;
  total_fat?: number;
  calories_per_serving?: number;
  protein_per_serving?: number;
  carbs_per_serving?: number;
  fat_per_serving?: number;
  ingredients?: RecipeIngredient[];
  is_saved?: boolean; // for current user
}

export interface RecipeIngredient {
  id: number;
  recipe_id: number;
  food_id: number;
  quantity_grams: number;
  // Joined
  food?: Food;
  calories?: number;
  protein?: number;
  carbs?: number;
  fat?: number;
}

export interface SavedRecipe {
  id: number;
  user_id: number;
  recipe_id: number;
  saved_at: string;
  recipe?: Recipe;
}

// ============================================
// WORKOUTS
// ============================================

export interface Exercise {
  id: number;
  name: string;
  muscle_group?: string; // e.g., 'chest', 'back', 'legs', 'shoulders', 'arms', 'core'
  equipment?: string; // e.g., 'barbell', 'dumbbell', 'machine', 'bodyweight'
}

export interface Workout {
  id: number;
  user_id: number;
  name?: string; // optional custom name
  date: string; // ISO date string
  duration_minutes?: number;
  notes?: string;
  created_at: string;
  // Joined
  exercises?: WorkoutExercise[];
}

export interface WorkoutExercise {
  id: number;
  workout_id: number;
  exercise_id: number;
  order_index: number;
  // Joined
  exercise?: Exercise;
  sets?: WorkoutSet[];
}

export interface WorkoutSet {
  id: number;
  workout_exercise_id: number;
  set_number: number;
  reps: number;
  weight_kg: number; // 0 for bodyweight
  is_completed: boolean;
}

// ============================================
// STREAKS
// ============================================

export interface StreakData {
  current_streak: number;
  longest_streak: number;
  last_active_date: string | null; // ISO date of last workout or rest day
}

export interface RestDay {
  id: number;
  user_id: number;
  date: string; // ISO date string
  created_at: string;
}

// ============================================
// API RESPONSE WRAPPERS
// ============================================

export interface ApiResponse<T> {
  data: T;
  message?: string;
}

export interface ApiError {
  error: string;
  details?: unknown;
}

// ============================================
// CONSTANTS
// ============================================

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