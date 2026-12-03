/// Food-related state providers using Riverpod.
library;

import 'package:riverpod/riverpod.dart';
import 'package:riverpod_annotation/riverpod_annotation.dart';
import '../../data/models/food.dart';
import '../../data/repositories/food_repository.dart';
import '../../core/utils/date_utils.dart';
import 'api_providers.dart';

part 'food_providers.g.dart';

/// Current selected date for food tracking (defaults to today)
@riverpod
class SelectedFoodDate extends _$SelectedFoodDate {
  @override
  String build() => today();

  void setDate(String date) => state = date;

  void setToday() => state = today();
}

/// Search query for food list
@riverpod
class FoodSearchQuery extends _$FoodSearchQuery {
  @override
  String build() => '';

  void setQuery(String query) => state = query;

  void clear() => state = '';
}

/// All foods list (cached)
@riverpod
Future<List<Food>> foodsList(Ref ref) async {
  final FoodRepository repository = ref.watch(foodRepositoryProvider);
  final String search = ref.watch(foodSearchQueryProvider);
  return repository.getFoods(search: search.isEmpty ? null : search);
}

/// Daily nutrition summary
@riverpod
Future<DailySummary> dailySummary(Ref ref) async {
  final FoodRepository repository = ref.watch(foodRepositoryProvider);
  final String date = ref.watch(selectedFoodDateProvider);
  return repository.getDailySummary(date);
}

/// Daily food logs
@riverpod
Future<List<FoodLog>> dailyFoodLogs(Ref ref) async {
  final FoodRepository repository = ref.watch(foodRepositoryProvider);
  final String date = ref.watch(selectedFoodDateProvider);
  return repository.getDailyLogs(date);
}

/// Daily goals
@riverpod
Future<DailyGoals> dailyGoals(Ref ref) async {
  final FoodRepository repository = ref.watch(foodRepositoryProvider);
  return repository.getGoals();
}

/// Selected food for logging modal
@riverpod
class SelectedFood extends _$SelectedFood {
  @override
  Food? build() => null;

  void select(Food food) => state = food;

  void clear() => state = null;
}

/// Quantity for logging food
@riverpod
class LogQuantity extends _$LogQuantity {
  @override
  int build() => 100;

  void setQuantity(int quantity) => state = quantity.clamp(1, 10000);

  void reset() => state = 100;
}

/// Multi-select mode for food logs
@riverpod
class FoodLogSelectionMode extends _$FoodLogSelectionMode {
  @override
  Set<int> build() => <int>{};

  void toggle(int logId) {
    state = <int>{...state};
    if (state.contains(logId)) {
      state.remove(logId);
    } else {
      state.add(logId);
    }
  }

  void select(int logId) => state = <int>{...state, logId};

  void clear() => state = <int>{};
}

/// Multi-select mode for foods list
@riverpod
class FoodSelectionMode extends _$FoodSelectionMode {
  @override
  Set<int> build() => <int>{};

  void toggle(int foodId) {
    state = <int>{...state};
    if (state.contains(foodId)) {
      state.remove(foodId);
    } else {
      state.add(foodId);
    }
  }

  void select(int foodId) => state = <int>{...state, foodId};

  void clear() => state = <int>{};
}

/// Goals modal state
@riverpod
class GoalsModalState extends _$GoalsModalState {
  @override
  DailyGoals build() =>
      const DailyGoals(calories: 2000, protein: 150, carbs: 200, fat: 70);

  void updateGoals(DailyGoals goals) => state = goals;

  void reset(DailyGoals goals) => state = goals;
}

/// Loading state for mutations
@riverpod
class FoodMutationLoading extends _$FoodMutationLoading {
  @override
  bool build() => false;

  void setLoading(bool loading) => state = loading;
}
