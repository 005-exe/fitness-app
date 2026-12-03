/// Recipe repository — reads and writes recipe data via the REST API.
library;

import '../api/api_client.dart';
import '../models/food.dart';
import '../models/parse.dart';
import '../models/recipe.dart';

class RecipeRepository {
  const RecipeRepository(this._apiClient);

  final ApiClient _apiClient;

  Future<List<Recipe>> getRecipes({bool? saved}) async {
    final List<dynamic> data = await _apiClient.getRecipes(saved: saved);
    return data
        .whereType<Map<dynamic, dynamic>>()
        .map((Map<dynamic, dynamic> json) => Recipe.fromJson(parseMap(json)))
        .toList();
  }

  Future<Recipe?> getRecipe(int id) async {
    final dynamic data = await _apiClient.getRecipe(id);
    if (data is Map) return Recipe.fromJson(parseMap(data));
    return null;
  }

  Future<Recipe> createRecipe({
    required String name,
    required String instructions,
    required int servings,
    required List<RecipeDraftIngredient> ingredients,
    String? description,
  }) async {
    final dynamic data = await _apiClient.createRecipe(<String, dynamic>{
      'name': name,
      'description': description,
      'instructions': instructions,
      'servings': servings,
      'ingredients': ingredients
          .map((RecipeDraftIngredient ing) => <String, dynamic>{
                'food_id': ing.foodId,
                'quantity_grams': ing.quantityGrams,
              })
          .toList(),
    });

    if (data is Map) return Recipe.fromJson(parseMap(data));
    throw Exception('Failed to create recipe: invalid response');
  }

  Future<void> saveRecipe(int recipeId) => _apiClient.saveRecipe(recipeId);

  Future<void> unsaveRecipe(int recipeId) => _apiClient.unsaveRecipe(recipeId);

  Future<FoodLog> logRecipe({
    required int recipeId,
    required double servings,
    required String date,
    required String mealType,
  }) async {
    final dynamic data = await _apiClient.logRecipe(recipeId, <String, dynamic>{
      'servings': servings,
      'date': date,
      'meal_type': mealType,
    });

    if (data is Map) return FoodLog.fromJson(parseMap(data));
    throw Exception('Failed to log recipe: invalid response');
  }
}
