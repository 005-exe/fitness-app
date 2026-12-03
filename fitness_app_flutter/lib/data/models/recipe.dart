/// Recipe and recipe-ingredient models.
library;

import 'food.dart';
import 'parse.dart';

class RecipeIngredient {
  const RecipeIngredient({
    required this.id,
    required this.recipeId,
    required this.foodId,
    required this.quantityGrams,
    this.food,
    this.calories = 0,
    this.protein = 0,
    this.carbs = 0,
    this.fat = 0,
  });

  final int id;
  final int recipeId;
  final int foodId;
  final double quantityGrams;
  final Food? food;
  final double calories;
  final double protein;
  final double carbs;
  final double fat;

  factory RecipeIngredient.fromJson(Map<String, dynamic> json) =>
      RecipeIngredient(
        id: parseInt(json['id']),
        recipeId: parseInt(json['recipe_id']),
        foodId: parseInt(json['food_id']),
        quantityGrams: parseDouble(json['quantity_grams']),
        food:
            json['food'] is Map ? Food.fromJson(parseMap(json['food'])) : null,
        calories: parseDouble(json['calories']),
        protein: parseDouble(json['protein']),
        carbs: parseDouble(json['carbs']),
        fat: parseDouble(json['fat']),
      );
}

class Recipe {
  const Recipe({
    required this.id,
    required this.name,
    required this.servings,
    required this.instructions,
    required this.createdBy,
    required this.createdAt,
    this.description,
    this.totalCalories = 0,
    this.totalProtein = 0,
    this.totalCarbs = 0,
    this.totalFat = 0,
    this.caloriesPerServing = 0,
    this.proteinPerServing = 0,
    this.carbsPerServing = 0,
    this.fatPerServing = 0,
    this.ingredients = const <RecipeIngredient>[],
    this.isSaved = false,
  });

  final int id;
  final String name;
  final String? description;
  final int servings;
  final String instructions;
  final int createdBy;
  final String createdAt;
  final double totalCalories;
  final double totalProtein;
  final double totalCarbs;
  final double totalFat;
  final double caloriesPerServing;
  final double proteinPerServing;
  final double carbsPerServing;
  final double fatPerServing;
  final List<RecipeIngredient> ingredients;
  final bool isSaved;

  Recipe copyWith({bool? isSaved, List<RecipeIngredient>? ingredients}) =>
      Recipe(
        id: id,
        name: name,
        description: description,
        servings: servings,
        instructions: instructions,
        createdBy: createdBy,
        createdAt: createdAt,
        totalCalories: totalCalories,
        totalProtein: totalProtein,
        totalCarbs: totalCarbs,
        totalFat: totalFat,
        caloriesPerServing: caloriesPerServing,
        proteinPerServing: proteinPerServing,
        carbsPerServing: carbsPerServing,
        fatPerServing: fatPerServing,
        ingredients: ingredients ?? this.ingredients,
        isSaved: isSaved ?? this.isSaved,
      );

  factory Recipe.fromJson(Map<String, dynamic> json) => Recipe(
        id: parseInt(json['id']),
        name: parseString(json['name']),
        description: parseStringOrNull(json['description']),
        servings: parseInt(json['servings'], 1),
        instructions: parseString(json['instructions']),
        createdBy: parseInt(json['created_by']),
        createdAt: parseString(json['created_at']),
        totalCalories: parseDouble(json['total_calories']),
        totalProtein: parseDouble(json['total_protein']),
        totalCarbs: parseDouble(json['total_carbs']),
        totalFat: parseDouble(json['total_fat']),
        caloriesPerServing: parseDouble(json['calories_per_serving']),
        proteinPerServing: parseDouble(json['protein_per_serving']),
        carbsPerServing: parseDouble(json['carbs_per_serving']),
        fatPerServing: parseDouble(json['fat_per_serving']),
        ingredients: parseList(json['ingredients'])
            .whereType<Map<dynamic, dynamic>>()
            .map((Map<dynamic, dynamic> e) =>
                RecipeIngredient.fromJson(parseMap(e)))
            .toList(),
        isSaved: parseBool(json['is_saved']),
      );
}

/// Ingredient being composed in the "Create Recipe" sheet.
class RecipeDraftIngredient {
  RecipeDraftIngredient({
    required this.foodId,
    required this.quantityGrams,
    this.food,
  });

  final int foodId;
  double quantityGrams;
  final Food? food;
}
