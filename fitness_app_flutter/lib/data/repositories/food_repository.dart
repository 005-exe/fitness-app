/// Food repository — foods, daily logs, summaries and goals.
library;

import 'dart:convert';

import '../../core/constants/storage_keys.dart';
import '../../core/storage/storage_service.dart';
import '../api/api_client.dart';
import '../models/food.dart';
import '../models/parse.dart';

class FoodRepository {
  const FoodRepository(this._apiClient, this._storage);

  final ApiClient _apiClient;
  final StorageService _storage;

  Future<List<Food>> getFoods({String? search, String? category}) async {
    try {
      final List<dynamic> data =
          await _apiClient.getFoods(search: search, category: category);
      final List<Food> foods = data
          .whereType<Map<dynamic, dynamic>>()
          .map((Map<dynamic, dynamic> json) => Food.fromJson(parseMap(json)))
          .toList();
      await _cacheFoods(foods);
      return foods;
    } on Object catch (_) {
      return _cachedFoods();
    }
  }

  Future<Food?> getFood(int id) async {
    final dynamic data = await _apiClient.getFood(id);
    if (data is Map) return Food.fromJson(parseMap(data));
    return null;
  }

  Future<FoodLog> logFood({
    required int foodId,
    required double quantityGrams,
    required String mealType,
    required String date,
  }) async {
    final dynamic data = await _apiClient.logFood(<String, dynamic>{
      'food_id': foodId,
      'quantity_grams': quantityGrams,
      'meal_type': mealType,
      'date': date,
    });

    if (data is Map) return FoodLog.fromJson(parseMap(data));
    throw Exception('Failed to log food: invalid response');
  }

  Future<DailySummary> getDailySummary(String date) async {
    final dynamic data = await _apiClient.getDailySummary(date);
    if (data is Map) return DailySummary.fromJson(parseMap(data));
    throw Exception('Failed to load daily summary: invalid response');
  }

  Future<List<FoodLog>> getDailyLogs(String date) async {
    final List<dynamic> data = await _apiClient.getDailyLogs(date);
    return data
        .whereType<Map<dynamic, dynamic>>()
        .map((Map<dynamic, dynamic> json) => FoodLog.fromJson(parseMap(json)))
        .toList();
  }

  Future<void> deleteFoodLog(int id) => _apiClient.deleteFoodLog(id);

  Future<DailyGoals> updateGoals(DailyGoals goals) async {
    final dynamic data = await _apiClient.updateGoals(goals.toJson());
    if (data is Map) return DailyGoals.fromJson(parseMap(data));
    return goals;
  }

  Future<DailyGoals> getGoals() async {
    final dynamic data = await _apiClient.getGoals();
    if (data is Map) return DailyGoals.fromJson(parseMap(data));
    return const DailyGoals();
  }

  Future<void> _cacheFoods(List<Food> foods) async {
    await _storage.setString(
      StorageKeys.cachedFoods,
      jsonEncode(foods.map((Food f) => f.toJson()).toList()),
    );
  }

  Future<List<Food>> _cachedFoods() async {
    final String? raw = await _storage.getString(StorageKeys.cachedFoods);
    if (raw == null) return <Food>[];
    try {
      final List<dynamic> decoded = jsonDecode(raw) as List<dynamic>;
      return decoded
          .whereType<Map<dynamic, dynamic>>()
          .map((Map<dynamic, dynamic> json) => Food.fromJson(parseMap(json)))
          .toList();
    } on Object catch (_) {
      return <Food>[];
    }
  }
}
