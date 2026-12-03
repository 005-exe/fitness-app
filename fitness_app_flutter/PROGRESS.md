# Flutter Fitness App - Progress Tracker

## Project Overview
Flutter rewrite of the React Native fitness app (`../mobile`), matching its UI
design 1:1. Backend: Express + MySQL (shared with the React Native version and
**never modified** by this app).

Architecture: Riverpod (hand-written providers, no codegen) + GoRouter + Dio +
plain hand-written models.

## Current Status: ✅ Compiles clean

- `flutter analyze` → **No issues found**
- `flutter test` → **11 tests pass** (router, widget kit, all five screens)
- `flutter build web --release` → **builds successfully**

## Structure

### Core
- `lib/core/constants/design_tokens.dart` - `AppColors`, `AppSpacing`, `AppRadius`, `AppText`, `AppDecor`, `AppTheme.light()`
- `lib/core/constants/api_constants.dart` - API base URL (via `--dart-define`), all endpoints
- `lib/core/constants/storage_keys.dart` - schedule, program start date, preferences, cache keys
- `lib/core/constants/schedule_constants.dart` - seeded exercises, Push/Legs/Pull templates, `buildInitialSchedule()`
- `lib/core/utils/date_utils.dart` - date helpers matching RN `date.ts`
- `lib/core/utils/macro_utils.dart` - macro math matching RN `macros.ts`
- `lib/core/utils/format_utils.dart` - `fmtNum`, `fmtGram`, `fmtMacro`, `titleCase`, `plural`
- `lib/core/utils/schedule_store.dart` - persist the 7-day schedule + `program_start_date`
- `lib/core/storage/storage_service.dart` - SharedPreferences → in-memory fallback

### Data
- `lib/data/models/parse.dart` - `parseInt`/`parseDouble`/`parseString`/`parseBool`/`parseMap`/`parseList` (API returns DECIMALs as strings)
- `lib/data/models/food.dart` - Food, FoodLog, DailyGoals, DailySummary
- `lib/data/models/recipe.dart` - Recipe, RecipeIngredient, RecipeDraftIngredient
- `lib/data/models/workout.dart` - Exercise, WorkoutSet, WorkoutExercise, Workout, ScheduleExercise, ScheduleDay
- `lib/data/models/streak.dart` - StreakData, RestDay
- `lib/data/api/api_client.dart` - Dio client (unchanged contract, all endpoints)
- `lib/data/repositories/*.dart` - food, recipe, workout, streak repositories

### Presentation
- `lib/presentation/providers/api_providers.dart` - `dioProvider`, `apiClientProvider`, `storageServiceProvider`, four repository providers
- `lib/app/router.dart` - GoRouter with 5 tabs + `AppBottomNavBar`
- `lib/presentation/widgets/` - shared kit: `app_card`, `controls`, `sheet`, `page_scaffold`, `streak_summary_card`, `activity_grid`, `nutrition_summary_card`, `workout_summary_card`, `food_row`, `recipe_card`, `schedule_day_card`, `exercise_picker_sheet`, `sets_reps_sheet`
- `lib/presentation/screens/` - `dashboard`, `food`, `recipes`, `workouts`, `profile`

## Screen Parity with React Native

| Flutter screen | RN source | Contents |
|---|---|---|
| `dashboard_screen.dart` | `mobile/app/(tabs)/index.tsx` | Streak split card, nutrition card, today's workout card, 30-day grid, goals sheet |
| `food_screen.dart` | `mobile/app/(tabs)/food.tsx` | Search, Logged Today, long-press multi-select (log/delete), log-quantity sheet |
| `recipes_screen.dart` | `mobile/app/(tabs)/recipes.tsx` | Saved recipes, Premade sheet, detail sheet with servings, custom recipe builder |
| `workouts_screen.dart` | `mobile/app/(tabs)/workouts.tsx` | 7-day cycle cards, Training/Rest toggle, quick-apply templates, exercise picker, log workout, long-press swap, reset |
| `profile_screen.dart` | `mobile/app/(tabs)/profile.tsx` | Schedule reset card + confirm/instructions dialogs |

## Removed / Deliberately Out of Scope of the old plan
- Freezed / json_serializable / riverpod_generator codegen - dropped in favour of
  plain classes and an explicit provider graph (the generated files were corrupt).
- `ionicons` package - its `IconData` subclass fails to compile on Flutter 3.x, so
  all icons use Material `Icons.*` mapped 1:1 to the RN Ionicons names.
- Local database fallback, auth, dark theme - not part of the RN app either.

## Commands
```powershell
flutter pub get
flutter analyze
flutter test
flutter run -d windows      # or -d chrome
flutter build web --release
```

## Backend Connection
- Windows/Web use `http://localhost:3000/api`.
- Android emulator: `flutter run --dart-define=API_BASE_URL=http://10.0.2.2:3000/api`.
- Physical device: `--dart-define=API_BASE_URL=http://<LAN-IP>:3000/api`.
- The Express server (port 3000) must be running.

## Design Token Reference (from React Native)
- Canvas: `#ECEFF4` · Surface: `#FFFFFF` · Border: `#E2E8F0` · Ink: `#0F172A`
- Workout Green: `#16A34A` · Rest Blue: `#3B82F6`
- Calories Orange: `#F97316` · Protein Blue: `#2563EB` · Carbs Green: `#16A34A` · Fat Amber: `#D97706`
- Streak Amber: `#D97706` / `#FEF3C7` / `#FFFBEB`

## Next Session Priorities
1. Run the app against the live Express server and eyeball each tab next to the RN app.
2. Add widget tests for the sheets (log food, recipe detail, exercise picker).
3. Optional: motion polish (sheet slide timing, card press feedback).
