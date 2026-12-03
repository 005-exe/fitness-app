# Flutter Fitness App - Progress Tracker

## Project Overview
Flutter rewrite of the React Native fitness app with Cupertino (iOS-style) design.
Backend: Express + MySQL (shared with React Native version)
Architecture: Riverpod + GoRouter + Dio + Freezed

## Completed Phases

### ✅ Phase 1: Project Setup & Core Infrastructure
- [x] `pubspec.yaml` - Dependencies configured (Riverpod, GoRouter, Dio, Freezed, JSON Serializable, SharedPreferences)
- [x] `analysis_options.yaml` - Strict linting rules
- [x] `lib/main.dart` - App entry point with themes, Riverpod, GoRouter
- [x] `lib/app/router.dart` - GoRouter configuration with 5 tabs + modal routes
- [x] Design tokens matching React Native colors exactly

### ✅ Phase 2: Core Utilities & Constants
- [x] `lib/core/constants/design_tokens.dart` - Complete color system, spacing, radius, shadows, typography
- [x] `lib/core/constants/api_constants.dart` - API base URL (via --dart-define), all endpoints
- [x] `lib/core/constants/storage_keys.dart` - Storage keys for schedule, program start date, preferences, cache
- [x] `lib/core/utils/date_utils.dart` - All date functions matching React Native date.ts
- [x] `lib/core/utils/macro_utils.dart` - Macro calculations matching React Native macros.ts
- [x] `lib/core/storage/storage_service.dart` - 3-tier fallback (SharedPreferences → Memory)

### ✅ Phase 3: Data Models (Freezed)
- [x] `lib/data/models/food.dart` - Food, FoodLog, DailySummary, DailyGoals, MealType
- [x] `lib/data/models/recipe.dart` - Recipe, RecipeIngredient, SavedRecipe, CreateRecipeRequest, LogRecipeRequest
- [x] `lib/data/models/workout.dart` - Exercise, Workout, WorkoutExercise, WorkoutSet, CreateWorkoutRequest, ScheduleExercise, ScheduleDay, muscleGroups, equipmentTypes
- [x] `lib/data/models/streak.dart` - StreakData, RestDay, AddRestDayRequest

### ✅ Phase 4: API Layer
- [x] `lib/data/api/api_client.dart` - Retrofit interface with all endpoints, Dio factory with logging/error interceptors
- [x] `lib/data/repositories/food_repository.dart` - Food API calls with error handling
- [x] `lib/data/repositories/recipe_repository.dart` - Recipe API calls
- [x] `lib/data/repositories/workout_repository.dart` - Workout/Exercise/Schedule API calls
- [x] `lib/data/repositories/streak_repository.dart` - Streak/Rest day API calls

### ✅ Phase 5: State Management (Riverpod)
- [x] `lib/presentation/providers/api_providers.dart` - Core providers (Dio, ApiClient, Storage, Repositories)
- [x] `lib/presentation/providers/food_providers.dart` - Food tracking state (date, search, logs, goals, selection modes)
- [x] `lib/presentation/providers/recipe_providers.dart` - Recipe state (lists, detail, create form, selection modes)
- [x] `lib/presentation/providers/workout_providers.dart` - Workout state (exercises, schedule, sets/reps form, history)
- [x] `lib/presentation/providers/streak_providers.dart` - Streak state (data, rest days, modals)
- [x] `lib/presentation/providers/index.dart` - Exports

### ✅ Phase 6: UI Screens
- [x] `lib/presentation/screens/dashboard/dashboard_screen.dart` - Streak card, nutrition summary, workout summary, 30-day calendar grid
- [x] `lib/presentation/screens/food/food_screen.dart` - Search, daily summary, meal sections, logging, goals modal
- [x] `lib/presentation/screens/recipes/recipes_screen.dart` - Tabbed (Saved/Discover), recipe cards, detail modal
- [x] `lib/presentation/screens/workouts/workouts_screen.dart` - Program day banner, week navigator, schedule day cards, exercise picker
- [x] `lib/presentation/screens/profile/profile_screen.dart` - User header, streak badges, weekly target, goals, actions

### ✅ Phase 7: Shared Widgets
- [x] `lib/presentation/widgets/streak_card.dart` - Current streak, longest streak, weekly target progress
- [x] `lib/presentation/widgets/nutrition_summary_card.dart` - Calorie ring, macro bars
- [x] `lib/presentation/widgets/workout_summary_card.dart` - Today's exercises with completion status
- [x] `lib/presentation/widgets/calendar_grid.dart` - 30-day grid with workout/rest/future states
- [x] `lib/presentation/widgets/progress_ring.dart` - Circular progress indicator
- [x] `lib/presentation/widgets/food_log_tile.dart` - Food log with macros, swipe to delete
- [x] `lib/presentation/widgets/meal_section.dart` - Grouped by meal type with macro summaries
- [x] `lib/presentation/widgets/recipe_card.dart` - Recipe with stats, macros, actions
- [x] `lib/presentation/widgets/schedule_day_card.dart` - Day exercises with log buttons
- [x] `lib/presentation/widgets/exercise_picker_sheet.dart` - Bottom sheet for logging workouts
- [x] `lib/presentation/widgets/streak_badge.dart` - Achievement badges
- [x] `lib/presentation/widgets/stat_card.dart` - Key metric display cards

## Pending / Known Issues

### 🔄 Code Generation
- [x] Freezed models generated
- [x] JSON serialization generated
- [x] Riverpod providers generated
- [ ] Retrofit client - **SKIPPED** (using manual Dio calls instead due to generator compatibility issues)

### 🎯 To Implement / Polish
- [ ] Connect all repository methods to actual API calls (currently using mock/placeholder data)
- [ ] Implement food search screen with results
- [ ] Implement log food modal with quantity picker
- [ ] Implement recipe detail modal with servings
- [ ] Implement create recipe screen with ingredient search
- [ ] Implement log workout screen with sets/reps/weight
- [ ] Implement create custom exercise screen
- [ ] Implement goals editor with API persistence
- [ ] Add pull-to-refresh on all list screens
- [ ] Add proper error handling with user-friendly messages
- [ ] Add loading skeletons for all async data
- [ ] Implement program start date picker in Profile
- [ ] Add rest day calendar in Profile
- [ ] Add streak history view
- [ ] Test on iOS and Android
- [ ] Run `flutter analyze` and fix any issues

### 📱 Platform Specific
- [ ] iOS: Configure Info.plist for permissions
- [ ] Android: Configure permissions in AndroidManifest.xml
- [ ] Test on physical devices

## Next Session Priorities
1. Run `flutter analyze` and fix any static analysis issues
2. Implement the missing modal screens (food search, log food, recipe detail, create recipe, log workout, create exercise)
3. Connect repository methods to real API endpoints
4. Add integration tests for critical flows
5. Polish UI/UX details (animations, haptics, transitions)

## Commands to Run
```bash
# Install dependencies
flutter pub get

# Generate code
dart run build_runner build --delete-conflicting-outputs

# Run app
flutter run

# Analyze
flutter analyze

# Test
flutter test
```

## Backend Connection
- Windows/Web use `http://localhost:3000/api` by default.
- For an Android emulator, use `flutter run --dart-define=API_BASE_URL=http://10.0.2.2:3000/api`.
- For a physical device, use the development computer's LAN IP, e.g.
  `flutter run --dart-define=API_BASE_URL=http://192.168.1.100:3000/api`.
- Backend must be running (Express + MySQL on port 3000)

## Design Token Reference (from React Native)
- Primary: #0F172A (Slate 900)
- Workout Green: #16A34A (Green 600)
- Rest Blue: #3B82F6 (Blue 500)
- Streak Orange: #F97316 (Orange 500)
- Streak Amber: #F59E0B (Amber 500)
- Calories Red: #EF4444 (Red 500)
- Protein Blue: #2563EB (Blue 600)
- Carbs Green: #16A34A (Green 600)
- Fat Amber: #D97706 (Amber 600)