/**
 * Food Logs routes - log food, daily summary, goals.
 */

import { Router } from 'express';
import { query, execute, queryOne } from '../config/db';
import { validate } from '../middleware/validate';
import { z } from 'zod';
import { calculateMacros } from '../utils/macros';

const router = Router();

// Validation schemas
const logFoodBody = z.object({
  food_id: z.number().int().positive(),
  quantity_grams: z.number().positive(),
  meal_type: z.enum(['breakfast', 'lunch', 'dinner', 'snack']),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/), // YYYY-MM-DD
});

const dailySummaryQuery = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
});

const goalsBody = z.object({
  calories: z.number().int().min(500).max(10000),
  protein: z.number().int().min(20).max(1000),
  carbs: z.number().int().min(20).max(1000),
  fat: z.number().int().min(10).max(1000),
});

const userId = 1; // Hardcoded for now

/**
 * POST /api/food-logs
 * Log a food entry
 */
router.post('/', validate({ body: logFoodBody }), async (req, res) => {
  const { food_id, quantity_grams, meal_type, date } = req.body;

  // Verify food exists
  const food = await queryOne<{ calories_per_100g: number; protein_per_100g: number; carbs_per_100g: number; fat_per_100g: number }>(
    'SELECT `calories_per_100g`, `protein_per_100g`, `carbs_per_100g`, `fat_per_100g` FROM `foods` WHERE `id` = ?',
    [food_id]
  );

  if (!food) {
    return res.status(404).json({ error: 'Food not found' });
  }

  // Calculate macros for this quantity
  const macros = calculateMacros(food, quantity_grams);

  // Insert food log
  const result = await execute(
    `INSERT INTO \`food_logs\` (\`user_id\`, \`food_id\`, \`quantity_grams\`, \`meal_type\`, \`logged_date\`)
     VALUES (?, ?, ?, ?, ?)`,
    [userId, food_id, quantity_grams, meal_type, date]
  );

  res.status(201).json({
    id: result.insertId,
    user_id: userId,
    food_id,
    quantity_grams,
    meal_type,
    logged_date: date,
    ...macros,
  });
});

/**
 * GET /api/food-logs/summary?date=YYYY-MM-DD
 * Get daily summary with totals vs goals
 */
router.get('/summary', validate({ query: dailySummaryQuery }), async (req, res) => {
  const { date } = req.query as { date: string };

  // Get goals
  const goals = await queryOne<{ calories: number; protein: number; carbs: number; fat: number }>(
    'SELECT `calories`, `protein`, `carbs`, `fat` FROM `goals` WHERE `user_id` = ?',
    [userId]
  );

  // Get food logs for the day with food details
  const logs = await query<{
    id: number;
    food_id: number;
    quantity_grams: number;
    meal_type: string;
    logged_date: string;
    calories_per_100g: number;
    protein_per_100g: number;
    carbs_per_100g: number;
    fat_per_100g: number;
    food_name: string;
  }>(`
    SELECT fl.*, f.\`name\` as food_name, f.\`calories_per_100g\`, f.\`protein_per_100g\`, f.\`carbs_per_100g\`, f.\`fat_per_100g\`
    FROM \`food_logs\` fl
    JOIN \`foods\` f ON fl.\`food_id\` = f.\`id\`
    WHERE fl.\`user_id\` = ? AND fl.\`logged_date\` = ?
    ORDER BY FIELD(fl.\`meal_type\`, 'breakfast', 'lunch', 'dinner', 'snack'), fl.\`created_at\`
  `, [userId, date]);

  // Calculate totals and group by meal
  const byMeal: Record<string, typeof logs> = {
    breakfast: [],
    lunch: [],
    dinner: [],
    snack: [],
  };

  let totals = { calories: 0, protein: 0, carbs: 0, fat: 0 };

  for (const log of logs) {
    const macros = calculateMacros(log, log.quantity_grams);
    const entry = { ...log, ...macros };
    byMeal[log.meal_type].push(entry);
    totals.calories += macros.calories;
    totals.protein += macros.protein;
    totals.carbs += macros.carbs;
    totals.fat += macros.fat;
  }

  res.json({
    date,
    ...totals,
    goals: goals || { calories: 2000, protein: 150, carbs: 200, fat: 70 },
    byMeal,
  });
});

/**
 * GET /api/goals
 * Get user's daily goals
 */
router.get('/goals', async (_req, res) => {
  const goals = await queryOne(
    'SELECT `calories`, `protein`, `carbs`, `fat` FROM `goals` WHERE `user_id` = ?',
    [userId]
  );
  res.json(goals || { calories: 2000, protein: 150, carbs: 200, fat: 70 });
});

/**
 * PUT /api/goals
 * Update user's daily goals
 */
router.put('/goals', validate({ body: goalsBody }), async (req, res) => {
  const { calories, protein, carbs, fat } = req.body;

  await execute(
    `INSERT INTO \`goals\` (\`user_id\`, \`calories\`, \`protein\`, \`carbs\`, \`fat\`)
     VALUES (?, ?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE
       \`calories\` = VALUES(\`calories\`),
       \`protein\` = VALUES(\`protein\`),
       \`carbs\` = VALUES(\`carbs\`),
       \`fat\` = VALUES(\`fat\`)`,
    [userId, calories, protein, carbs, fat]
  );

  res.json({ calories, protein, carbs, fat });
});

export default router;