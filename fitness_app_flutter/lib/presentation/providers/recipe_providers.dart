/// Recipe-related state providers using Riverpod.
library;

import 'package:riverpod/riverpod.dart';
import 'package:riverpod_annotation/riverpod_annotation.dart';
import '../../data/models/recipe.dart';
import '../../data/models/food.dart';
import '../../data/repositories/food_repository.dart';
import '../../data/repositories/recipe_repository.dart';
import '../../core/utils/macro_utils.dart';
import 'api_providers.dart';

part 'recipe_providers.g.dart';

/// All recipes list
@riverpod
Future<List<Recipe>> recipesList(Ref ref) async {
  final RecipeRepository repository = ref.watch(recipeRepositoryProvider);
  return repository.getRecipes();
}

/// Saved recipes (filtered)
@riverpod
Future<List<Recipe>> savedRecipes(Ref ref) async {
  final List<Recipe> allRecipes = await ref.watch(recipesListProvider.future);
  return allRecipes.where((Recipe r) => r.isSaved ?? false).toList();
}

/// Premade recipes (filtered)
@riverpod
Future<List<Recipe>> premadeRecipes(Ref ref) async {
  final List<Recipe> allRecipes = await ref.watch(recipesListProvider.future);
  return allRecipes.where((Recipe r) => r.isSaved != true).toList();
}

/// Selected recipe for detail modal
@riverpod
class SelectedRecipe extends _$SelectedRecipe {
  @override
  Recipe? build() => null;

  void select(Recipe recipe) => state = recipe;

  void clear() => state = null;
}

/// Servings to log for selected recipe
@riverpod
class LogRecipeServings extends _$LogRecipeServings {
  @override
  double build() => 0.5;

  void setServings(double servings) => state = servings.clamp(0.5, 10.0);

  void reset(double defaultServings) => state = defaultServings < 1 ? 0.5 : 1.0;
}

/// Create recipe form state
@riverpod
class CreateRecipeState extends _$CreateRecipeState {
  @override
  _CreateRecipeForm build() => const _CreateRecipeForm();

  void setName(String name) => state = state.copyWith(name: name);
  void setDescription(String description) => state = state.copyWith(description: description);
  void setInstructions(String instructions) => state = state.copyWith(instructions: instructions);
  void setServings(int servings) => state = state.copyWith(servings: servings.clamp(1, 50));

  void addIngredient(CreateRecipeIngredient ingredient) {
    state = state.copyWith(ingredients: <CreateRecipeIngredient>[...state.ingredients, ingredient]);
  }

  void updateIngredientQuantity(int index, double quantity) {
    final List<CreateRecipeIngredient> ingredients = List<CreateRecipeIngredient>.from(state.ingredients);
    if (index >= 0 && index < ingredients.length) {
      ingredients[index] = ingredients[index].copyWith(quantityGrams: quantity.clamp(1, 10000));
      state = state.copyWith(ingredients: ingredients);
    }
  }

  void removeIngredient(int index) {
    final List<CreateRecipeIngredient> ingredients = List<CreateRecipeIngredient>.from(state.ingredients);
    if (index >= 0 && index < ingredients.length) {
      ingredients.removeAt(index);
      state = state.copyWith(ingredients: ingredients);
    }
  }

  void setIngredients(List<CreateRecipeIngredient> ingredients) {
    state = state.copyWith(ingredients: ingredients);
  }

  void clear() => state = const _CreateRecipeForm();
}

/// Create recipe food search
@riverpod
class CreateRecipeFoodSearch extends _$CreateRecipeFoodSearch {
  @override
  String build() => '';

  void setQuery(String query) => state = query;

  void clear() => state = '';
}

/// Create recipe food search results
@riverpod
Future<List<Food>> createRecipeFoodResults(Ref ref) async {
  final String query = ref.watch(createRecipeFoodSearchProvider);
  if (query.trim().isEmpty) return <Food>[];

  final FoodRepository repository = ref.watch(foodRepositoryProvider);
  return repository.getFoods(search: query);
}

/// Create recipe multi-select
@riverpod
class CreateRecipeFoodSelection extends _$CreateRecipeFoodSelection {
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

  void clear() => state = <int>{};
}

/// Live macro calculations for create recipe
@riverpod
Macros createRecipeTotalMacros(Ref ref) {
  final _CreateRecipeForm formState = ref.watch(createRecipeStateProvider);
  return _calculateTotalMacros(formState.ingredients, ref);
}

@riverpod
Macros createRecipePerServingMacros(Ref ref) {
  final Macros total = ref.watch(createRecipeTotalMacrosProvider);
  final _CreateRecipeForm formState = ref.watch(createRecipeStateProvider);
  return calculatePerServingMacros(total, formState.servings);
}

Macros _calculateTotalMacros(List<CreateRecipeIngredient> ingredients, Ref ref) {
  // We need to fetch food data for each ingredient to calculate macros
  // This is a simplified version - in practice you'd want to cache food data
  return Macros.zero();
}

/// Premade recipe detail modal
@riverpod
class PremadeRecipeDetail extends _$PremadeRecipeDetail {
  @override
  Recipe? build() => null;

  void select(Recipe recipe) => state = recipe;

  void clear() => state = null;
}

/// Premade recipe servings to log
@riverpod
class PremadeLogServings extends _$PremadeLogServings {
  @override
  double build() => 0.5;

  void setServings(double servings) => state = servings.clamp(0.5, 10.0);

  void reset(double defaultServings) => state = defaultServings < 1 ? 0.5 : 1.0;
}

/// Multi-select for recipe list
@riverpod
class RecipeSelectionMode extends _$RecipeSelectionMode {
  @override
  Set<int> build() => <int>{};

  void toggle(int recipeId) {
    state = <int>{...state};
    if (state.contains(recipeId)) {
      state.remove(recipeId);
    } else {
      state.add(recipeId);
    }
  }

  void clear() => state = <int>{};
}

/// Loading state for mutations
@riverpod
class RecipeMutationLoading extends _$RecipeMutationLoading {
  @override
  bool build() => false;

  void setLoading(bool loading) => state = loading;
}

/// Internal form state class
class _CreateRecipeForm {
  final String name;
  final String description;
  final String instructions;
  final int servings;
  final List<CreateRecipeIngredient> ingredients;

  const _CreateRecipeForm({
    this.name = '',
    this.description = '',
    this.instructions = '',
    this.servings = 1,
    this.ingredients = const <CreateRecipeIngredient>[],
  });

  _CreateRecipeForm copyWith({
    String? name,
    String? description,
    String? instructions,
    int? servings,
    List<CreateRecipeIngredient>? ingredients,
  }) => _CreateRecipeForm(
      name: name ?? this.name,
      description: description ?? this.description,
      instructions: instructions ?? this.instructions,
      servings: servings ?? this.servings,
      ingredients: ingredients ?? this.ingredients,
    );
}