/// Macro calculations mirroring `mobile/src/utils/macros.ts`.
library;

import '../../data/models/food.dart';
import '../../data/models/recipe.dart';

class Macros {
  const Macros({
    this.calories = 0,
    this.protein = 0,
    this.carbs = 0,
    this.fat = 0,
  });

  final double calories;
  final double protein;
  final double carbs;
  final double fat;

  static const Macros zero = Macros();
}

/// Macros for a given food at a specific quantity (grams).
Macros calculateMacros(Food food, double quantityGrams) {
  if (quantityGrams <= 0) return Macros.zero;
  final double factor = quantityGrams / 100;
  return Macros(
    calories: (food.caloriesPer100g * factor).roundToDouble(),
    protein: (food.proteinPer100g * factor * 10).roundToDouble() / 10,
    carbs: (food.carbsPer100g * factor * 10).roundToDouble() / 10,
    fat: (food.fatPer100g * factor * 10).roundToDouble() / 10,
  );
}

/// Total macros for a recipe's ingredients (joined food data required).
Macros calculateRecipeMacros(List<RecipeIngredient> ingredients) {
  double calories = 0;
  double protein = 0;
  double carbs = 0;
  double fat = 0;

  for (final RecipeIngredient ingredient in ingredients) {
    final Food? food = ingredient.food;
    if (food == null) continue;
    final Macros macros = calculateMacros(food, ingredient.quantityGrams);
    calories += macros.calories;
    protein += macros.protein;
    carbs += macros.carbs;
    fat += macros.fat;
  }

  return Macros(
    calories: calories,
    protein: (protein * 10).roundToDouble() / 10,
    carbs: (carbs * 10).roundToDouble() / 10,
    fat: (fat * 10).roundToDouble() / 10,
  );
}

/// Per-serving macros from a total.
Macros calculatePerServingMacros(Macros total, num servings) {
  if (servings <= 0) return Macros.zero;
  return Macros(
    calories: (total.calories / servings).roundToDouble(),
    protein: (total.protein / servings * 10).roundToDouble() / 10,
    carbs: (total.carbs / servings * 10).roundToDouble() / 10,
    fat: (total.fat / servings * 10).roundToDouble() / 10,
  );
}

/// Percentage of a daily goal achieved, clamped to 100.
double calculateGoalPercentage(num current, num goal) {
  if (goal <= 0) return 0;
  return ((current / goal) * 100).clamp(0, 100).toDouble();
}
