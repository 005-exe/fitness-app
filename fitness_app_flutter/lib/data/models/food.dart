/// Food and nutrition models with Freezed for immutability and JSON serialization.
library;

import 'package:freezed_annotation/freezed_annotation.dart';

part 'food.freezed.dart';
part 'food.g.dart';

@freezed
abstract class Food with _$Food {
  const factory Food({
    required int id,
    required String name,
    required double caloriesPer100g,
    required double proteinPer100g,
    required double carbsPer100g,
    required double fatPer100g,
    String? category,
  }) = _Food;

  factory Food.fromJson(Map<String, dynamic> json) => _$FoodFromJson(json);
}

@freezed
abstract class FoodLog with _$FoodLog {
  const factory FoodLog({
    required int id,
    required int userId,
    required int foodId,
    required double quantityGrams,
    required String mealType, // 'breakfast' | 'lunch' | 'dinner' | 'snack'
    required String loggedDate, // ISO date string: 'YYYY-MM-DD'
    required String createdAt,
    // Joined fields (from API response)
    Food? food,
    String? foodName,
    int? calories,
    double? protein,
    double? carbs,
    double? fat,
  }) = _FoodLog;

  factory FoodLog.fromJson(Map<String, dynamic> json) => _$FoodLogFromJson(json);
}

@freezed
abstract class DailySummary with _$DailySummary {
  const factory DailySummary({
    required String date,
    required int calories,
    required double protein,
    required double carbs,
    required double fat,
    required DailyGoals goals,
    required Map<String, List<FoodLog>> byMeal,
  }) = _DailySummary;

  factory DailySummary.fromJson(Map<String, dynamic> json) => _$DailySummaryFromJson(json);
}

@freezed
abstract class DailyGoals with _$DailyGoals {
  const factory DailyGoals({
    required int calories,
    required int protein,
    required int carbs,
    required int fat,
  }) = _DailyGoals;

  factory DailyGoals.fromJson(Map<String, dynamic> json) => _$DailyGoalsFromJson(json);
}

/// Meal type enum
enum MealType {
  breakfast,
  lunch,
  dinner,
  snack;

  String get value => name;

  static MealType fromString(String value) => MealType.values.firstWhere(
      (MealType e) => e.value == value,
      orElse: () => MealType.breakfast,
    );

  String get displayName {
    switch (this) {
      case MealType.breakfast:
        return 'Breakfast';
      case MealType.lunch:
        return 'Lunch';
      case MealType.dinner:
        return 'Dinner';
      case MealType.snack:
        return 'Snack';
    }
  }

  String get shortName {
    switch (this) {
      case MealType.breakfast:
        return 'B';
      case MealType.lunch:
        return 'L';
      case MealType.dinner:
        return 'D';
      case MealType.snack:
        return 'S';
    }
  }
}

const List<MealType> mealTypes = MealType.values;