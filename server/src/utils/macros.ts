/**
 * Macro calculation utilities (server-side).
 * Mirrors mobile/src/utils/macros.ts - keep in sync!
 */

export interface FoodRow {
  calories_per_100g: number;
  protein_per_100g: number;
  carbs_per_100g: number;
  fat_per_100g: number;
}

export interface Macros {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}

/** Calculate macros for a food at a specific quantity (grams) */
export function calculateMacros(food: FoodRow, quantityGrams: number): Macros {
  const factor = quantityGrams / 100;
  return {
    calories: Math.round(food.calories_per_100g * factor),
    protein: Math.round(food.protein_per_100g * factor * 10) / 10,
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

/** Calculate total macros for recipe ingredients */
export function calculateRecipeMacros(
  ingredients: { food: FoodRow; quantity_grams: number }[]
): Macros {
  return sumMacros(...ingredients.map(ing => calculateMacros(ing.food, ing.quantity_grams)));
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