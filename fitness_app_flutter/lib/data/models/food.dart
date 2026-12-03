/// Food, food-log, daily summary and goal models.
///
/// Field names mirror the REST payloads one-for-one (snake_case).
library;

import 'parse.dart';

class Food {
  const Food({
    required this.id,
    required this.name,
    required this.caloriesPer100g,
    required this.proteinPer100g,
    required this.carbsPer100g,
    required this.fatPer100g,
    this.category,
  });

  final int id;
  final String name;
  final double caloriesPer100g;
  final double proteinPer100g;
  final double carbsPer100g;
  final double fatPer100g;
  final String? category;

  factory Food.fromJson(Map<String, dynamic> json) => Food(
        id: parseInt(json['id']),
        name: parseString(json['name']),
        caloriesPer100g: parseDouble(json['calories_per_100g']),
        proteinPer100g: parseDouble(json['protein_per_100g']),
        carbsPer100g: parseDouble(json['carbs_per_100g']),
        fatPer100g: parseDouble(json['fat_per_100g']),
        category: parseStringOrNull(json['category']),
      );

  Map<String, dynamic> toJson() => <String, dynamic>{
        'id': id,
        'name': name,
        'calories_per_100g': caloriesPer100g,
        'protein_per_100g': proteinPer100g,
        'carbs_per_100g': carbsPer100g,
        'fat_per_100g': fatPer100g,
        'category': category,
      };
}

class FoodLog {
  const FoodLog({
    required this.id,
    required this.userId,
    required this.foodId,
    required this.quantityGrams,
    required this.mealType,
    required this.loggedDate,
    required this.createdAt,
    this.food,
    this.foodName,
    this.calories = 0,
    this.protein = 0,
    this.carbs = 0,
    this.fat = 0,
  });

  final int id;
  final int userId;
  final int foodId;
  final double quantityGrams;
  final String mealType;
  final String loggedDate;
  final String createdAt;
  final Food? food;
  final String? foodName;
  final double calories;
  final double protein;
  final double carbs;
  final double fat;

  factory FoodLog.fromJson(Map<String, dynamic> json) => FoodLog(
        id: parseInt(json['id']),
        userId: parseInt(json['user_id']),
        foodId: parseInt(json['food_id']),
        quantityGrams: parseDouble(json['quantity_grams']),
        mealType: parseString(json['meal_type'], 'breakfast'),
        loggedDate: parseString(json['logged_date']),
        createdAt: parseString(json['created_at']),
        food:
            json['food'] is Map ? Food.fromJson(parseMap(json['food'])) : null,
        foodName: parseStringOrNull(json['food_name']),
        calories: parseDouble(json['calories']),
        protein: parseDouble(json['protein']),
        carbs: parseDouble(json['carbs']),
        fat: parseDouble(json['fat']),
      );
}

class DailyGoals {
  const DailyGoals({
    this.calories = 2000,
    this.protein = 150,
    this.carbs = 200,
    this.fat = 70,
  });

  final int calories;
  final int protein;
  final int carbs;
  final int fat;

  DailyGoals copyWith({int? calories, int? protein, int? carbs, int? fat}) =>
      DailyGoals(
        calories: calories ?? this.calories,
        protein: protein ?? this.protein,
        carbs: carbs ?? this.carbs,
        fat: fat ?? this.fat,
      );

  factory DailyGoals.fromJson(Map<String, dynamic> json) => DailyGoals(
        calories: parseInt(json['calories'], 2000),
        protein: parseInt(json['protein'], 150),
        carbs: parseInt(json['carbs'], 200),
        fat: parseInt(json['fat'], 70),
      );

  Map<String, dynamic> toJson() => <String, dynamic>{
        'calories': calories,
        'protein': protein,
        'carbs': carbs,
        'fat': fat,
      };
}

class DailySummary {
  const DailySummary({
    required this.date,
    required this.calories,
    required this.protein,
    required this.carbs,
    required this.fat,
    required this.goals,
  });

  final String date;
  final double calories;
  final double protein;
  final double carbs;
  final double fat;
  final DailyGoals goals;

  factory DailySummary.fromJson(Map<String, dynamic> json) => DailySummary(
        date: parseString(json['date']),
        calories: parseDouble(json['calories']),
        protein: parseDouble(json['protein']),
        carbs: parseDouble(json['carbs']),
        fat: parseDouble(json['fat']),
        goals: json['goals'] is Map
            ? DailyGoals.fromJson(parseMap(json['goals']))
            : const DailyGoals(),
      );

  /// Empty summary used when nothing has been logged yet.
  DailySummary.empty(String date, [DailyGoals goals = const DailyGoals()])
      : this(
          date: date,
          calories: 0,
          protein: 0,
          carbs: 0,
          fat: 0,
          goals: goals,
        );
}
