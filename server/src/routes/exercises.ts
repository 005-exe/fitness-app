/**
 * Exercises routes - list exercises (seeded reference data).
 */

import { Router } from 'express';
import { query, queryOne } from '../config/db';
import { validate } from '../middleware/validate';
import { z } from 'zod';

const router = Router();

const listExercisesQuery = z.object({
  muscle_group: z.string().optional(),
  limit: z.coerce.number().int().min(1).max(100).default(50),
  offset: z.coerce.number().int().min(0).default(0),
});

const exerciseIdParams = z.object({
  id: z.coerce.number().int().positive(),
});

/**
 * GET /api/exercises
 * List exercises with optional muscle group filter
 */
router.get('/', validate({ query: listExercisesQuery }), async (req, res) => {
  const { muscle_group, limit, offset } = req.query as {
    muscle_group?: string;
    limit: number;
    offset: number;
  };

  let sql = 'SELECT * FROM `exercises` WHERE 1=1';
  const params: unknown[] = [];

  if (muscle_group) {
    sql += ' AND `muscle_group` = ?';
    params.push(muscle_group);
  }

  sql += ' ORDER BY `muscle_group`, `name` LIMIT ? OFFSET ?';
  params.push(limit, offset);

  const exercises = await query(sql, params);
  res.json(exercises);
});

/**
 * GET /api/exercises/:id
 * Get single exercise
 */
router.get('/:id', validate({ params: exerciseIdParams }), async (req, res) => {
  const { id } = req.params as { id: string };
  const exercise = await queryOne('SELECT * FROM `exercises` WHERE `id` = ?', [id]);
  if (!exercise) {
    return res.status(404).json({ error: 'Exercise not found' });
  }
  res.json(exercise);
});

/**
 * GET /api/exercises/muscle-groups/list
 * Get list of all muscle groups
 */
router.get('/muscle-groups/list', async (_req, res) => {
  const rows = await query<{ muscle_group: string }>(
    'SELECT DISTINCT `muscle_group` FROM `exercises` WHERE `muscle_group` IS NOT NULL ORDER BY `muscle_group`'
  );
  res.json(rows.map(r => r.muscle_group));
});

export default router;