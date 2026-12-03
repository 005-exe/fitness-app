/// Storage keys for SharedPreferences and secure storage.
library;

class StorageKeys {
  // Program & Schedule
  static const String programStartDate = 'program_start_date';

  /// Key used by the React Native app for the 7-day workout schedule.
  static const String workoutSchedule = 'workout_schedule';
  static const String scheduleCache = 'schedule_cache';
  static const String scheduleCacheTimestamp = 'schedule_cache_timestamp';

  // Food & Nutrition
  static const String cachedFoods = 'cached_foods';
  static const String foodCacheTimestamp = 'food_cache_timestamp';
  static const String dailyGoals = 'daily_goals';
  static const String dailyGoalsTimestamp = 'daily_goals_timestamp';

  // Workouts
  static const String workoutCache = 'workout_cache';
  static const String workoutCacheTimestamp = 'workout_cache_timestamp';
  static const String completedExercises = 'completed_exercises';

  // Recipes
  static const String recipeCache = 'recipe_cache';
  static const String recipeCacheTimestamp = 'recipe_cache_timestamp';

  // Streaks
  static const String streakCache = 'streak_cache';
  static const String streakCacheTimestamp = 'streak_cache_timestamp';
  static const String restDaysCache = 'rest_days_cache';

  // User Preferences
  static const String userPreferences = 'user_preferences';
  static const String themeMode = 'theme_mode';
  static const String unitsMetric = 'units_metric';

  // Auth (secure storage)
  static const String authToken = 'auth_token';
  static const String refreshToken = 'refresh_token';
  static const String userId = 'user_id';
}
