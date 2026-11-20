/**
 * Seeded food database (50 common foods).
 * Matches seed.sql - keep in sync!
 * Per 100g values.
 */

import type { Food } from '../types';

export const SEEDED_FOODS: Omit<Food, 'id'>[] = [
  // PROTEIN SOURCES
  { name: 'Chicken Breast (raw)', calories_per_100g: 165, protein_per_100g: 31, carbs_per_100g: 0, fat_per_100g: 3.6, category: 'meat' },
  { name: 'Chicken Thigh (raw)', calories_per_100g: 209, protein_per_100g: 26, carbs_per_100g: 0, fat_per_100g: 10.9, category: 'meat' },
  { name: 'Ground Beef 90/10 (raw)', calories_per_100g: 176, protein_per_100g: 26, carbs_per_100g: 0, fat_per_100g: 8, category: 'meat' },
  { name: 'Ground Turkey (raw)', calories_per_100g: 149, protein_per_100g: 22, carbs_per_100g: 0, fat_per_100g: 7, category: 'meat' },
  { name: 'Salmon (raw)', calories_per_100g: 208, protein_per_100g: 25, carbs_per_100g: 0, fat_per_100g: 12, category: 'fish' },
  { name: 'Canned Tuna in Water', calories_per_100g: 86, protein_per_100g: 19, carbs_per_100g: 0, fat_per_100g: 1, category: 'fish' },
  { name: 'Eggs (whole)', calories_per_100g: 155, protein_per_100g: 13, carbs_per_100g: 1.1, fat_per_100g: 11, category: 'dairy' },
  { name: 'Egg Whites', calories_per_100g: 52, protein_per_100g: 11, carbs_per_100g: 0.7, fat_per_100g: 0.2, category: 'dairy' },
  { name: 'Greek Yogurt 0% Fat', calories_per_100g: 59, protein_per_100g: 10, carbs_per_100g: 3.6, fat_per_100g: 0.4, category: 'dairy' },
  { name: 'Greek Yogurt 2% Fat', calories_per_100g: 84, protein_per_100g: 8, carbs_per_100g: 4.7, fat_per_100g: 2.3, category: 'dairy' },
  { name: 'Cottage Cheese 1%', calories_per_100g: 72, protein_per_100g: 12, carbs_per_100g: 2.7, fat_per_100g: 1, category: 'dairy' },
  { name: 'Whey Protein Powder', calories_per_100g: 380, protein_per_100g: 80, carbs_per_100g: 8, fat_per_100g: 3, category: 'supplement' },

  // CARB SOURCES
  { name: 'White Rice (cooked)', calories_per_100g: 130, protein_per_100g: 2.7, carbs_per_100g: 28, fat_per_100g: 0.3, category: 'grain' },
  { name: 'Brown Rice (cooked)', calories_per_100g: 111, protein_per_100g: 2.6, carbs_per_100g: 23, fat_per_100g: 0.9, category: 'grain' },
  { name: 'Oats (dry)', calories_per_100g: 389, protein_per_100g: 16.9, carbs_per_100g: 66, fat_per_100g: 6.9, category: 'grain' },
  { name: 'Quinoa (cooked)', calories_per_100g: 120, protein_per_100g: 4.4, carbs_per_100g: 22, fat_per_100g: 1.9, category: 'grain' },
  { name: 'Sweet Potato (baked)', calories_per_100g: 86, protein_per_100g: 1.6, carbs_per_100g: 20, fat_per_100g: 0.1, category: 'vegetable' },
  { name: 'Potato (baked)', calories_per_100g: 93, protein_per_100g: 2.5, carbs_per_100g: 21, fat_per_100g: 0.1, category: 'vegetable' },
  { name: 'Pasta (cooked)', calories_per_100g: 131, protein_per_100g: 5, carbs_per_100g: 25, fat_per_100g: 1.1, category: 'grain' },
  { name: 'Whole Wheat Bread', calories_per_100g: 247, protein_per_100g: 13, carbs_per_100g: 41, fat_per_100g: 4.2, category: 'grain' },
  { name: 'White Bread', calories_per_100g: 265, protein_per_100g: 9, carbs_per_100g: 49, fat_per_100g: 3.2, category: 'grain' },
  { name: 'Banana', calories_per_100g: 89, protein_per_100g: 1.1, carbs_per_100g: 23, fat_per_100g: 0.3, category: 'fruit' },
  { name: 'Apple', calories_per_100g: 52, protein_per_100g: 0.3, carbs_per_100g: 14, fat_per_100g: 0.2, category: 'fruit' },
  { name: 'Blueberries', calories_per_100g: 57, protein_per_100g: 0.7, carbs_per_100g: 14, fat_per_100g: 0.3, category: 'fruit' },
  { name: 'Strawberries', calories_per_100g: 32, protein_per_100g: 0.7, carbs_per_100g: 7.7, fat_per_100g: 0.3, category: 'fruit' },

  // FAT SOURCES
  { name: 'Avocado', calories_per_100g: 160, protein_per_100g: 2, carbs_per_100g: 9, fat_per_100g: 15, category: 'fruit' },
  { name: 'Almonds', calories_per_100g: 579, protein_per_100g: 21, carbs_per_100g: 22, fat_per_100g: 50, category: 'nut' },
  { name: 'Peanut Butter', calories_per_100g: 588, protein_per_100g: 25, carbs_per_100g: 20, fat_per_100g: 50, category: 'nut' },
  { name: 'Olive Oil', calories_per_100g: 884, protein_per_100g: 0, carbs_per_100g: 0, fat_per_100g: 100, category: 'oil' },
  { name: 'Butter', calories_per_100g: 717, protein_per_100g: 0.9, carbs_per_100g: 0.1, fat_per_100g: 81, category: 'dairy' },
  { name: 'Cheddar Cheese', calories_per_100g: 403, protein_per_100g: 25, carbs_per_100g: 1.3, fat_per_100g: 33, category: 'dairy' },
  { name: 'Mozzarella Cheese', calories_per_100g: 280, protein_per_100g: 28, carbs_per_100g: 3.1, fat_per_100g: 17, category: 'dairy' },

  // VEGETABLES (low calorie, high volume)
  { name: 'Broccoli (raw)', calories_per_100g: 34, protein_per_100g: 2.8, carbs_per_100g: 7, fat_per_100g: 0.4, category: 'vegetable' },
  { name: 'Spinach (raw)', calories_per_100g: 23, protein_per_100g: 2.9, carbs_per_100g: 3.6, fat_per_100g: 0.4, category: 'vegetable' },
  { name: 'Bell Pepper', calories_per_100g: 31, protein_per_100g: 1, carbs_per_100g: 6, fat_per_100g: 0.3, category: 'vegetable' },
  { name: 'Carrots (raw)', calories_per_100g: 41, protein_per_100g: 0.9, carbs_per_100g: 10, fat_per_100g: 0.2, category: 'vegetable' },
  { name: 'Cucumber', calories_per_100g: 15, protein_per_100g: 0.7, carbs_per_100g: 3.6, fat_per_100g: 0.1, category: 'vegetable' },
  { name: 'Tomato', calories_per_100g: 18, protein_per_100g: 0.9, carbs_per_100g: 3.9, fat_per_100g: 0.2, category: 'vegetable' },
  { name: 'Lettuce (romaine)', calories_per_100g: 17, protein_per_100g: 1.2, carbs_per_100g: 3.3, fat_per_100g: 0.3, category: 'vegetable' },
  { name: 'Zucchini', calories_per_100g: 17, protein_per_100g: 1.2, carbs_per_100g: 3.1, fat_per_100g: 0.3, category: 'vegetable' },

  // LEGUMES
  { name: 'Black Beans (cooked)', calories_per_100g: 132, protein_per_100g: 8.9, carbs_per_100g: 24, fat_per_100g: 0.5, category: 'legume' },
  { name: 'Chickpeas (cooked)', calories_per_100g: 164, protein_per_100g: 8.9, carbs_per_100g: 27, fat_per_100g: 2.6, category: 'legume' },
  { name: 'Lentils (cooked)', calories_per_100g: 116, protein_per_100g: 9, carbs_per_100g: 20, fat_per_100g: 0.4, category: 'legume' },
];

export const FOOD_CATEGORIES = [
  'meat',
  'fish',
  'dairy',
  'grain',
  'fruit',
  'vegetable',
  'nut',
  'oil',
  'legume',
  'supplement',
] as const;