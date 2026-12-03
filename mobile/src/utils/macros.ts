/**
 * Macro calculation utilities.
 * All calculations based on per-100g values from food database.
 */

import type { Food, RecipeIngredient } from '../types';

export interface Macros {
  calories: number;
  protein: number; // grams
  carbs: number;   // grams
  fat: number;     // grams
}

/** Calculate macros for a given food at a specific quantity (grams) */
export function calculateMacros(food: Food, quantityGrams: number): Macros {
  const factor = quantityGrams / 100;
  return {
    calories: Math.round(food.calories_per_100g * factor),
    protein: Math.round(food.protein_per_100g * factor * 10) / 10, // 1 decimal
    carbs: Math.round(food.carbs_per_100g * factor * 10) / 10,
    fat: Math.round(food.fat_per_100g * factor * 10) / 10,
  };
}

/** Sum multiple macro objects */
export function sumMacros(...macrosList: Macros[]): Macros {
  return macrosList.reduce(
    (acc, m) => ({
      calories: acc.calories + m.calories,
      protein: acc.protein + m.protein,
      carbs: acc.carbs + m.carbs,
      fat: acc.fat + m.fat,
    }),
    { calories: 0, protein: 0, carbs: 0, fat: 0 }
  );
}

/** Calculate macros for a recipe ingredient (with joined food data) */
export function calculateIngredientMacros(ingredient: RecipeIngredient & { food: Food }): Macros {
  return calculateMacros(ingredient.food, ingredient.quantity_grams);
}

/** Calculate total macros for a recipe (all ingredients) */
export function calculateRecipeMacros(
  ingredients: (RecipeIngredient & { food: Food })[]
): Macros {
  return sumMacros(...ingredients.map(calculateIngredientMacros));
}

/** Calculate per-serving macros from total recipe macros */
export function calculatePerServingMacros(total: Macros, servings: number): Macros {
  if (servings <= 0) return { calories: 0, protein: 0, carbs: 0, fat: 0 };
  return {
    calories: Math.round(total.calories / servings),
    protein: Math.round((total.protein / servings) * 10) / 10,
    carbs: Math.round((total.carbs / servings) * 10) / 10,
    fat: Math.round((total.fat / servings) * 10) / 10,
  };
}

/** Calculate percentage of daily goal achieved */
export function calculateGoalPercentage(current: number, goal: number): number {
  if (goal <= 0) return 0;
  return Math.min(Math.round((current / goal) * 100), 100);
}

/** Format macros for display */
export function formatMacros(m: Macros): string {
  return `${m.calories} kcal | ${m.protein}g P / ${m.carbs}g C / ${m.fat}g F`;
}