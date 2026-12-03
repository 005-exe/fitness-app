/// Recipe repository - handles recipe data operations.
library;

import '../api/api_client.dart';
import '../models/recipe.dart';
import '../models/food.dart';

class RecipeRepository {
  final ApiClient _apiClient;

  RecipeRepository(this._apiClient);

  /// Get all recipes
  Future<List<Recipe>> getRecipes({bool? saved}) async {
    final List<dynamic> data = await _apiClient.getRecipes(saved: saved);
    return data
        .map((json) => Recipe.fromJson(json as Map<String, dynamic>))
        .toList();
  }

  /// Get a single recipe by ID
  Future<Recipe?> getRecipe(int id) async {
    final data = await _apiClient.getRecipe(id);
    if (data is Map<String, dynamic>) {
      return Recipe.fromJson(data);
    }
    return null;
  }

  /// Create a custom recipe
  Future<Recipe> createRecipe({
    required String name,
    required String instructions,
    required int servings,
    required List<CreateRecipeIngredient> ingredients,
    String? description,
  }) async {
    final CreateRecipeRequest body = CreateRecipeRequest(
      name: name,
      description: description,
      instructions: instructions,
      servings: servings,
      ingredients: ingredients,
    );

    final data = await _apiClient.createRecipe(body.toJson());
    if (data is Map<String, dynamic>) {
      return Recipe.fromJson(data);
    }
    throw Exception('Failed to create recipe: Invalid response');
  }

  /// Save a recipe
  Future<void> saveRecipe(int recipeId) async {
    await _apiClient.saveRecipe(recipeId);
  }

  /// Unsave a recipe
  Future<void> unsaveRecipe(int recipeId) async {
    await _apiClient.unsaveRecipe(recipeId);
  }

  /// Log a recipe to daily intake
  Future<FoodLog> logRecipe({
    required int recipeId,
    required double servings,
    required String date,
    required String mealType,
  }) async {
    final LogRecipeRequest request = LogRecipeRequest(
      servings: servings,
      date: date,
      mealType: mealType,
    );

    final data = await _apiClient.logRecipe(recipeId, request.toJson());
    if (data is Map<String, dynamic>) {
      return FoodLog.fromJson(data);
    }
    throw Exception('Failed to log recipe: Invalid response');
  }
}
