/// Recipe models with Freezed for immutability and JSON serialization.
library;

import 'package:freezed_annotation/freezed_annotation.dart';
import 'food.dart';

part 'recipe.freezed.dart';
part 'recipe.g.dart';

@freezed
abstract class Recipe with _$Recipe {
  const factory Recipe({
    required int id,
    required String name,
    required int servings,
    required String instructions,
    @JsonKey(name: 'created_by') required int createdBy, // 0 = seeded/system
    @JsonKey(name: 'created_at') required String createdAt,
    String? description,
    // Computed/joined fields
    @JsonKey(name: 'total_calories') int? totalCalories,
    @JsonKey(name: 'total_protein') double? totalProtein,
    @JsonKey(name: 'total_carbs') double? totalCarbs,
    @JsonKey(name: 'total_fat') double? totalFat,
    @JsonKey(name: 'calories_per_serving') int? caloriesPerServing,
    @JsonKey(name: 'protein_per_serving') double? proteinPerServing,
    @JsonKey(name: 'carbs_per_serving') double? carbsPerServing,
    @JsonKey(name: 'fat_per_serving') double? fatPerServing,
    List<RecipeIngredient>? ingredients,
    @JsonKey(name: 'is_saved') bool? isSaved,
  }) = _Recipe;

  factory Recipe.fromJson(Map<String, dynamic> json) => _$RecipeFromJson(json);
}

@freezed
abstract class RecipeIngredient with _$RecipeIngredient {
  const factory RecipeIngredient({
    required int id,
    @JsonKey(name: 'recipe_id') required int recipeId,
    @JsonKey(name: 'food_id') required int foodId,
    @JsonKey(name: 'quantity_grams') required double quantityGrams,
    // Joined
    Food? food,
    int? calories,
    double? protein,
    double? carbs,
    double? fat,
  }) = _RecipeIngredient;

  factory RecipeIngredient.fromJson(Map<String, dynamic> json) =>
      _$RecipeIngredientFromJson(json);
}

@freezed
abstract class SavedRecipe with _$SavedRecipe {
  const factory SavedRecipe({
    required int id,
    @JsonKey(name: 'user_id') required int userId,
    @JsonKey(name: 'recipe_id') required int recipeId,
    @JsonKey(name: 'saved_at') required String savedAt,
    Recipe? recipe,
  }) = _SavedRecipe;

  factory SavedRecipe.fromJson(Map<String, dynamic> json) =>
      _$SavedRecipeFromJson(json);
}

/// Create recipe request
@freezed
abstract class CreateRecipeRequest with _$CreateRecipeRequest {
  const factory CreateRecipeRequest({
    required String name,
    required String instructions,
    required int servings,
    required List<CreateRecipeIngredient> ingredients,
    String? description,
  }) = _CreateRecipeRequest;

  factory CreateRecipeRequest.fromJson(Map<String, dynamic> json) =>
      _$CreateRecipeRequestFromJson(json);
}

@freezed
abstract class CreateRecipeIngredient with _$CreateRecipeIngredient {
  const factory CreateRecipeIngredient({
    required int foodId,
    required double quantityGrams,
  }) = _CreateRecipeIngredient;

  factory CreateRecipeIngredient.fromJson(Map<String, dynamic> json) =>
      _$CreateRecipeIngredientFromJson(json);
}

/// Log recipe request
@freezed
abstract class LogRecipeRequest with _$LogRecipeRequest {
  const factory LogRecipeRequest({
    required double servings,
    required String date,
    required String mealType,
  }) = _LogRecipeRequest;

  factory LogRecipeRequest.fromJson(Map<String, dynamic> json) =>
      _$LogRecipeRequestFromJson(json);
}
