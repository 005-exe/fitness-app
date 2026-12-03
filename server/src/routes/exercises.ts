/**
 * Exercises routes - list exercises (seeded reference data).
 */

import { Router } from 'express';
import { query, queryOne, execute } from '../config/db.js';
import { validate } from '../middleware/validate.js';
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

const createExerciseBody = z.object({
  name: z.string().min(1).max(100),
  muscle_group: z.enum(['chest', 'back', 'legs', 'shoulders', 'arms', 'core', 'cardio']).optional(),
  equipment: z.enum(['barbell', 'dumbbell', 'machine', 'cable', 'bodyweight', 'kettlebell', 'band']).optional(),
});

/**
 * GET /api/exercises
 * List exercises with optional muscle group filter
 */
router.get('/', validate({ query: listExercisesQuery }), async (req, res, next) => {
  try {
    const { muscle_group, limit, offset } = req.query as unknown as {
      muscle_group?: string;
      limit: number;
      offset: number;
    };

    // Clamp limit/offset to safe integers for direct SQL interpolation
    const safeLimit = Math.max(1, Math.min(200, Math.floor(Number(limit) || 50)));
    const safeOffset = Math.max(0, Math.floor(Number(offset) || 0));

    let sql = 'SELECT * FROM `exercises` WHERE 1=1';
    const params: unknown[] = [];

    if (muscle_group) {
      sql += ' AND `muscle_group` = ?';
      params.push(muscle_group);
    }

    // Interpolate validated integers directly (MySQL doesn't support ? for LIMIT/OFFSET)
    sql += ` ORDER BY \`muscle_group\`, \`name\` LIMIT ${safeLimit} OFFSET ${safeOffset}`;

    const exercises = await query(sql, params);
    res.json(exercises);
  } catch (err) {
    next(err);
  }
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

/**
 * POST /api/exercises
 * Create a new custom exercise
 */
router.post('/', validate({ body: createExerciseBody }), async (req, res) => {
  const { name, muscle_group, equipment } = req.body as {
    name: string;
    muscle_group?: string;
    equipment?: string;
  };

  const result = await execute(
    'INSERT INTO `exercises` (`name`, `muscle_group`, `equipment`) VALUES (?, ?, ?)',
    [name, muscle_group || null, equipment || null]
  );

  const newExercise = await queryOne('SELECT * FROM `exercises` WHERE `id` = ?', [result.insertId]);
  res.status(201).json(newExercise);
});

export default router;