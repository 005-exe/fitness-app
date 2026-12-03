/// Food repository - handles food data operations and caching.
library;

import '../api/api_client.dart';
import '../models/food.dart';
import '../../core/storage/storage_service.dart';
import '../../core/constants/storage_keys.dart';

class FoodRepository {
  final ApiClient _apiClient;
  final StorageService _storage;

  FoodRepository(this._apiClient, this._storage);

  /// Get all foods with optional search/filter
  Future<List<Food>> getFoods({String? search, String? category}) async {
    try {
      final List<dynamic> data =
          await _apiClient.getFoods(search: search, category: category);
      return data
          .map((json) => Food.fromJson(json as Map<String, dynamic>))
          .toList();
    } catch (e) {
      // Try to return cached foods on error
      return _getCachedFoods();
    }
  }

  /// Get a single food by ID
  Future<Food?> getFood(int id) async {
    try {
      final data = await _apiClient.getFood(id);
      if (data is Map<String, dynamic>) {
        return Food.fromJson(data);
      }
      return null;
    } catch (e) {
      // Try cache
      final List<Food> cached = await _getCachedFoods();
      return cached.firstWhere((Food f) => f.id == id, orElse: () => throw e);
    }
  }

  /// Log a food entry
  Future<FoodLog> logFood({
    required int foodId,
    required double quantityGrams,
    required String mealType,
    required String date,
  }) async {
    final data = await _apiClient.logFood(<String, dynamic>{
      'food_id': foodId,
      'quantity_grams': quantityGrams,
      'meal_type': mealType,
      'date': date,
    });

    if (data is Map<String, dynamic>) {
      return FoodLog.fromJson(data);
    }
    throw Exception('Failed to log food: Invalid response');
  }

  /// Get daily nutrition summary
  Future<DailySummary> getDailySummary(String date) async {
    final data = await _apiClient.getDailySummary(date);
    if (data is Map<String, dynamic>) {
      return DailySummary.fromJson(data);
    }
    throw Exception('Failed to get daily summary: Invalid response');
  }

  /// Get daily food logs
  Future<List<FoodLog>> getDailyLogs(String date) async {
    final List<dynamic> data = await _apiClient.getDailyLogs(date);
    return data
        .map((json) => FoodLog.fromJson(json as Map<String, dynamic>))
        .toList();
  }

  /// Delete a food log
  Future<void> deleteFoodLog(int id) async {
    await _apiClient.deleteFoodLog(id);
  }

  /// Update daily goals
  Future<DailyGoals> updateGoals(DailyGoals goals) async {
    final data = await _apiClient.updateGoals(<String, dynamic>{
      'calories': goals.calories,
      'protein': goals.protein,
      'carbs': goals.carbs,
      'fat': goals.fat,
    });

    if (data is Map<String, dynamic>) {
      return DailyGoals.fromJson(data);
    }
    throw Exception('Failed to update goals: Invalid response');
  }

  /// Get daily goals
  Future<DailyGoals> getGoals() async {
    final data = await _apiClient.getGoals();
    if (data is Map<String, dynamic>) {
      return DailyGoals.fromJson(data);
    }
    throw Exception('Failed to get goals: Invalid response');
  }

  /// Cache foods locally
  Future<void> cacheFoods(List<Food> foods) async {
    final String jsonString =
        foods.map((Food f) => f.toJson()).toList().toString();
    await _storage.setString(StorageKeys.cachedFoods, jsonString);
    await _storage.setInt(
        StorageKeys.foodCacheTimestamp, DateTime.now().millisecondsSinceEpoch);
  }

  /// Get cached foods
  Future<List<Food>> _getCachedFoods() async {
    final String? jsonString =
        await _storage.getString(StorageKeys.cachedFoods);
    if (jsonString == null) return <Food>[];
    // Note: In a real app, you'd parse the JSON properly
    // For now, return empty list as fallback
    return <Food>[];
  }
}
