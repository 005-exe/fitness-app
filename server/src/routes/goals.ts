/**
 * Goals routes - get and update daily nutrition goals.
 */
import { Router } from 'express';
import { query, execute, queryOne } from '../config/db.js';
import { validate } from '../middleware/validate.js';
import { z } from 'zod';

const router = Router();

const goalsBody = z.object({
  calories: z.number().int().min(500).max(10000),
  protein: z.number().int().min(20).max(1000),
  carbs: z.number().int().min(20).max(1000),
  fat: z.number().int().min(10).max(1000),
});

const userId = 1; // Hardcoded for now

/**
 * GET /api/goals
 * Get user's daily goals
 */
router.get('/', async (_req, res) => {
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
router.put('/', validate({ body: goalsBody }), async (req, res) => {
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