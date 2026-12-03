/**
 * Recipes routes - CRUD, save/unsave, log recipe.
 */

import { Router } from 'express';
import { query, execute, queryOne } from '../config/db';
import { validate } from '../middleware/validate';
import { z } from 'zod';
import { calculateRecipeMacros, calculatePerServingMacros } from '../utils/macros';

const router = Router();

const userId = 1; // Hardcoded for now

// Validation schemas
const recipeBody = z.object({
  name: z.string().min(1).max(150),
  description: z.string().optional(),
  servings: z.number().int().positive().default(1),
  instructions: z.string().min(1),
  ingredients: z.array(z.object({
    food_id: z.number().int().positive(),
    quantity_grams: z.number().positive(),
  })).min(1),
});

const recipeIdParams = z.object({
  id: z.coerce.number().int().positive(),
});

const logRecipeBody = z.object({
  servings: z.number().positive().default(1),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  meal_type: z.enum(['breakfast', 'lunch', 'dinner', 'snack']),
});

/**
 * GET /api/recipes
 * List recipes (optionally filter by saved)
 */
router.get('/', async (req, res) => {
  const { saved } = req.query as { saved?: string };

  let sql = `
    SELECT r.*, u.name as creator_name
    FROM \`recipes\` r
    LEFT JOIN \`users\` u ON r.\`created_by\` = u.\`id\`
  `;
  const params: unknown[] = [];

  if (saved === 'true') {
    sql += `
      JOIN \`saved_recipes\` sr ON r.\`id\` = sr.\`recipe_id\`
      WHERE sr.\`user_id\` = ?
    `;
    params.push(userId);
  } else if (saved === 'false') {
    sql += `
      LEFT JOIN \`saved_recipes\` sr ON r.\`id\` = sr.\`recipe_id\` AND sr.\`user_id\` = ?
      WHERE sr.\`id\` IS NULL
    `;
    params.push(userId);
  }

  sql += ' ORDER BY r.\`created_at\` DESC';

  const recipes = await query(sql, params);

  // Get ingredients for each recipe
  for (const recipe of recipes) {
    const ingredients = await query<{
      id: number;
      recipe_id: number;
      food_id: number;
      quantity_grams: number;
      food_name: string;
      calories_per_100g: number;
      protein_per_100g: number;
      carbs_per_100g: number;
      fat_per_100g: number;
    }>(`
      SELECT ri.*, f.\`name\` as food_name, f.\`calories_per_100g\`, f.\`protein_per_100g\`, f.\`carbs_per_100g\`, f.\`fat_per_100g\`
      FROM \`recipe_ingredients\` ri
      JOIN \`foods\` f ON ri.\`food_id\` = f.\`id\`
      WHERE ri.\`recipe_id\` = ?
    `, [recipe.id]);

    recipe.ingredients = ingredients;

    // Calculate macros
    const total = calculateRecipeMacros(ingredients.map(i => ({
      food: i,
      quantity_grams: i.quantity_grams,
    })));
    const perServing = calculatePerServingMacros(total, recipe.servings);

    recipe.total_calories = total.calories;
    recipe.total_protein = total.protein;
    recipe.total_carbs = total.carbs;
    recipe.total_fat = total.fat;
    recipe.calories_per_serving = perServing.calories;
    recipe.protein_per_serving = perServing.protein;
    recipe.carbs_per_serving = perServing.carbs;
    recipe.fat_per_serving = perServing.fat;

    // Check if saved by current user
    const saved = await queryOne(
      'SELECT 1 FROM \`saved_recipes\` WHERE \`user_id\` = ? AND \`recipe_id\` = ?',
      [userId, recipe.id]
    );
    recipe.is_saved = !!saved;
  }

  res.json(recipes);
});

/**
 * GET /api/recipes/:id
 * Get single recipe with ingredients and macros
 */
router.get('/:id', validate({ params: recipeIdParams }), async (req, res) => {
  const { id } = req.params as { id: string };

  const recipe = await queryOne<{
    id: number;
    name: string;
    description: string | null;
    servings: number;
    instructions: string;
    created_by: number;
    created_at: string;
    updated_at: string;
  }>('SELECT * FROM `recipes` WHERE `id` = ?', [id]);

  if (!recipe) {
    return res.status(404).json({ error: 'Recipe not found' });
  }

  // Get ingredients
  const ingredients = await query<{
    id: number;
    food_id: number;
    quantity_grams: number;
    food_name: string;
    calories_per_100g: number;
    protein_per_100g: number;
    carbs_per_100g: number;
    fat_per_100g: number;
  }>(`
    SELECT ri.*, f.\`name\` as food_name, f.\`calories_per_100g\`, f.\`protein_per_100g\`, f.\`carbs_per_100g\`, f.\`fat_per_100g\`
    FROM \`recipe_ingredients\` ri
    JOIN \`foods\` f ON ri.\`food_id\` = f.\`id\`
    WHERE ri.\`recipe_id\` = ?
  `, [id]);

  recipe.ingredients = ingredients;

  // Calculate macros
  const total = calculateRecipeMacros(ingredients.map(i => ({
    food: i,
    quantity_grams: i.quantity_grams,
  })));
  const perServing = calculatePerServingMacros(total, recipe.servings);

  recipe.total_calories = total.calories;
  recipe.total_protein = total.protein;
  recipe.total_carbs = total.carbs;
  recipe.total_fat = total.fat;
  recipe.calories_per_serving = perServing.calories;
  recipe.protein_per_serving = perServing.protein;
  recipe.carbs_per_serving = perServing.carbs;
  recipe.fat_per_serving = perServing.fat;

  // Check if saved
  const saved = await queryOne(
    'SELECT 1 FROM `saved_recipes` WHERE `user_id` = ? AND `recipe_id` = ?',
    [userId, id]
  );
  recipe.is_saved = !!saved;

  res.json(recipe);
});

/**
 * POST /api/recipes
 * Create a new recipe
 */
router.post('/', validate({ body: recipeBody }), async (req, res) => {
  const { name, description, servings, instructions, ingredients } = req.body;

  // Create recipe
  const result = await execute(
    `INSERT INTO \`recipes\` (\`name\`, \`description\`, \`servings\`, \`instructions\`, \`created_by\`)
     VALUES (?, ?, ?, ?, ?)`,
    [name, description || null, servings, instructions, userId]
  );

  const recipeId = result.insertId;

  // Add ingredients
  for (const ing of ingredients) {
    await execute(
      `INSERT INTO \`recipe_ingredients\` (\`recipe_id\`, \`food_id\`, \`quantity_grams\`)
       VALUES (?, ?, ?)`,
      [recipeId, ing.food_id, ing.quantity_grams]
    );
  }

  res.status(201).json({ id: recipeId, message: 'Recipe created' });
});

/**
 * POST /api/recipes/:id/save
 * Save a recipe to user's collection
 */
router.post('/:id/save', validate({ params: recipeIdParams }), async (req, res) => {
  const { id } = req.params as { id: string };

  // Verify recipe exists
  const recipe = await queryOne('SELECT 1 FROM `recipes` WHERE `id` = ?', [id]);
  if (!recipe) {
    return res.status(404).json({ error: 'Recipe not found' });
  }

  await execute(
    `INSERT IGNORE INTO \`saved_recipes\` (\`user_id\`, \`recipe_id\`) VALUES (?, ?)`,
    [userId, id]
  );

  res.json({ id: parseInt(id), message: 'Recipe saved' });
});

/**
 * DELETE /api/recipes/:id/save
 * Unsave a recipe
 */
router.delete('/:id/save', validate({ params: recipeIdParams }), async (req, res) => {
  const { id } = req.params as { id: string };

  await execute(
    `DELETE FROM \`saved_recipes\` WHERE \`user_id\` = ? AND \`recipe_id\` = ?`,
    [userId, id]
  );

  res.json({ message: 'Recipe unsaved' });
});

/**
 * POST /api/recipes/:id/log
 * Log a recipe to daily intake (creates food_logs for each ingredient)
 */
router.post('/:id/log', validate({ params: recipeIdParams, body: logRecipeBody }), async (req, res) => {
  const { id } = req.params as { id: string };
  const { servings, date, meal_type } = req.body;

  // Get recipe ingredients
  const ingredients = await query<{
    food_id: number;
    quantity_grams: number;
  }>(
    'SELECT `food_id`, `quantity_grams` FROM `recipe_ingredients` WHERE `recipe_id` = ?',
    [id]
  );

  if (!ingredients.length) {
    return res.status(400).json({ error: 'Recipe has no ingredients' });
  }

  // Calculate factor (servings / recipe.servings)
  const recipe = await queryOne<{ servings: number }>('SELECT `servings` FROM `recipes` WHERE `id` = ?', [id]);
  const factor = servings / (recipe?.servings || 1);

  // Log each ingredient scaled by factor
  for (const ing of ingredients) {
    const scaledQuantity = ing.quantity_grams * factor;
    await execute(
      `INSERT INTO \`food_logs\` (\`user_id\`, \`food_id\`, \`quantity_grams\`, \`meal_type\`, \`logged_date\`)
       VALUES (?, ?, ?, ?, ?)`,
      [userId, ing.food_id, scaledQuantity, meal_type, date]
    );
  }

  res.json({ message: 'Recipe logged', ingredients_logged: ingredients.length });
});

export default router;