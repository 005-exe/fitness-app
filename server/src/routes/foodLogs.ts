/**
 * Food Logs routes - log food, daily summary.
 */

import { Router } from 'express';
import { query, execute, queryOne } from '../config/db.js';
import { validate } from '../middleware/validate.js';
import { z } from 'zod';
import { calculateMacros } from '../utils/macros.js';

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

const listLogsQuery = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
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

  // Round totals for clean display
  const round1 = (val: number) => Math.round(val * 10) / 10;
  const roundedTotals = {
    calories: Math.round(totals.calories),
    protein: round1(totals.protein),
    carbs: round1(totals.carbs),
    fat: round1(totals.fat),
  };

  res.json({
    date,
    ...roundedTotals,
    goals: goals || { calories: 2000, protein: 150, carbs: 200, fat: 70 },
    byMeal,
  });
});

/**
 * GET /api/food-logs?date=YYYY-MM-DD
 * Get all food logs for a specific day
 */
router.get('/', validate({ query: listLogsQuery }), async (req, res) => {
  const { date } = req.query as { date: string };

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
    ORDER BY fl.\`created_at\`
  `, [userId, date]);

  const logsWithMacros = logs.map(log => {
    const macros = calculateMacros(log, log.quantity_grams);
    return {
      id: log.id,
      food_name: log.food_name,
      quantity_grams: log.quantity_grams,
      meal_type: log.meal_type,
      logged_date: log.logged_date,
      ...macros,
    };
  });

  res.json(logsWithMacros);
});

/**
 * DELETE /api/food-logs/:id
 * Delete a food log (only if it belongs to user_id = 1)
 */
router.delete('/:id', async (req, res) => {
  const logId = parseInt(req.params.id, 10);

  if (isNaN(logId)) {
    return res.status(400).json({ error: 'Invalid log ID' });
  }

  const result = await execute(
    'DELETE FROM `food_logs` WHERE `id` = ? AND `user_id` = ?',
    [logId, userId]
  );

  if (result.affectedRows === 0) {
    return res.status(404).json({ error: 'Food log not found' });
  }

  res.status(204).send();
});

export default router;