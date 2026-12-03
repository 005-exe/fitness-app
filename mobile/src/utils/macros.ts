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

const ZERO_MACROS: Macros = { calories: 0, protein: 0, carbs: 0, fat: 0 };

/** Safely coerce a value to a finite number, defaulting to 0 */
function toNum(v: unknown): number {
  const n = typeof v === 'number' ? v : Number(v);
  return Number.isFinite(n) ? n : 0;
}

/** Check if a Food object has valid macro fields */
function hasValidMacros(food: Food | undefined | null): food is Food {
  return (
    food != null &&
    Number.isFinite(food.calories_per_100g) &&
    Number.isFinite(food.protein_per_100g) &&
    Number.isFinite(food.carbs_per_100g) &&
    Number.isFinite(food.fat_per_100g)
  );
}

/** Calculate macros for a given food at a specific quantity (grams) */
export function calculateMacros(food: Food, quantityGrams: number): Macros {
  if (!hasValidMacros(food) || quantityGrams <= 0) {
    return ZERO_MACROS;
  }
  const factor = quantityGrams / 100;
  return {
    calories: Math.round(toNum(food.calories_per_100g) * factor),
    protein: Math.round(toNum(food.protein_per_100g) * factor * 10) / 10,
    carbs: Math.round(toNum(food.carbs_per_100g) * factor * 10) / 10,
    fat: Math.round(toNum(food.fat_per_100g) * factor * 10) / 10,
  };
}

/** Sum multiple macro objects */
export function sumMacros(...macrosList: Macros[]): Macros {
  return macrosList.reduce(
    (acc, m) => ({
      calories: acc.calories + toNum(m.calories),
      protein: acc.protein + toNum(m.protein),
      carbs: acc.carbs + toNum(m.carbs),
      fat: acc.fat + toNum(m.fat),
    }),
    { calories: 0, protein: 0, carbs: 0, fat: 0 }
  );
}

/** Calculate macros for a recipe ingredient (with joined food data) */
export function calculateIngredientMacros(ingredient: RecipeIngredient & { food?: Food }): Macros {
  if (!hasValidMacros(ingredient.food)) {
    return ZERO_MACROS;
  }
  return calculateMacros(ingredient.food, toNum(ingredient.quantity_grams));
}

/** Calculate total macros for a recipe (all ingredients) */
export function calculateRecipeMacros(
  ingredients: (RecipeIngredient & { food?: Food })[]
): Macros {
  const validIngredients = ingredients.filter((ing) => hasValidMacros(ing.food));
  return sumMacros(...validIngredients.map(calculateIngredientMacros));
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