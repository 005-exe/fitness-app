/**
 * Workouts routes - CRUD for workout sessions.
 */

import { Router } from 'express';
import { query, execute, queryOne } from '../config/db.js';
import { validate } from '../middleware/validate.js';
import { z } from 'zod';

const router = Router();

const userId = 1; // Hardcoded for now

// Validation schemas
const workoutBody = z.object({
  name: z.string().max(150).optional(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  duration_minutes: z.number().int().positive().optional(),
  notes: z.string().optional(),
  exercises: z.array(z.object({
    exercise_id: z.number().int().positive(),
    sets: z.array(z.object({
      reps: z.number().int().positive(),
      weight_kg: z.number().min(0),
    })).min(1),
  })).min(1),
});

const workoutIdParams = z.object({
  id: z.coerce.number().int().positive(),
});

const listWorkoutsQuery = z.object({
  date_from: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  date_to: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  limit: z.coerce.number().int().min(1).max(100).default(50),
  offset: z.coerce.number().int().min(0).default(0),
});

/**
 * GET /api/workouts
 * List workouts with optional date range
 */
router.get('/', validate({ query: listWorkoutsQuery }), async (req, res, next) => {
  try {
    const { date_from, date_to, limit, offset } = req.query as unknown as {
      date_from?: string;
      date_to?: string;
      limit: number;
      offset: number;
    };

    // Clamp limit/offset to safe integers for direct SQL interpolation
    const safeLimit = Math.max(1, Math.min(200, Math.floor(Number(limit) || 50)));
    const safeOffset = Math.max(0, Math.floor(Number(offset) || 0));

    let sql = 'SELECT * FROM `workouts` WHERE `user_id` = ?';
    const params: unknown[] = [userId];

    if (date_from) {
      sql += ' AND `date` >= ?';
      params.push(date_from);
    }
    if (date_to) {
      sql += ' AND `date` <= ?';
      params.push(date_to);
    }

    // Interpolate validated integers directly (MySQL doesn't support ? for LIMIT/OFFSET)
    sql += ` ORDER BY \`date\` DESC, \`created_at\` DESC LIMIT ${safeLimit} OFFSET ${safeOffset}`;

    const workouts = await query<Record<string, any>>(sql, params);

    // Get exercises and sets for each workout
    for (const workout of workouts) {
      const exercises = await query<{
        id: number;
        workout_id: number;
        exercise_id: number;
        order_index: number;
        exercise_name: string;
        muscle_group: string | null;
        equipment: string | null;
        sets: unknown[];
      }>(`
        SELECT we.*, e.\`name\` as exercise_name, e.\`muscle_group\`, e.\`equipment\`
        FROM \`workout_exercises\` we
        JOIN \`exercises\` e ON we.\`exercise_id\` = e.\`id\`
        WHERE we.\`workout_id\` = ?
        ORDER BY we.\`order_index\`
      `, [workout.id]);

      for (const ex of exercises) {
        const sets = await query<{
          id: number;
          workout_exercise_id: number;
          set_number: number;
          reps: number;
          weight_kg: number;
          is_completed: boolean;
        }>(
          'SELECT * FROM `workout_sets` WHERE `workout_exercise_id` = ? ORDER BY `set_number`',
          [ex.id]
        );
        ex.sets = sets;
      }

      workout.exercises = exercises;
    }

    res.json(workouts);
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/workouts/:id
 * Get single workout with exercises and sets
 */
router.get('/:id', validate({ params: workoutIdParams }), async (req, res) => {
  const { id } = req.params as { id: string };

  const workout = await queryOne<Record<string, any>>('SELECT * FROM `workouts` WHERE `id` = ? AND `user_id` = ?', [id, userId]);
  if (!workout) {
    return res.status(404).json({ error: 'Workout not found' });
  }

  const exercises = await query<{
    id: number;
    workout_id: number;
    exercise_id: number;
    order_index: number;
    exercise_name: string;
    muscle_group: string | null;
    equipment: string | null;
    sets: unknown[];
  }>(`
    SELECT we.*, e.\`name\` as exercise_name, e.\`muscle_group\`, e.\`equipment\`
    FROM \`workout_exercises\` we
    JOIN \`exercises\` e ON we.\`exercise_id\` = e.\`id\`
    WHERE we.\`workout_id\` = ?
    ORDER BY we.\`order_index\`
  `, [id]);

  for (const ex of exercises) {
    const sets = await query<{
      id: number;
      workout_exercise_id: number;
      set_number: number;
      reps: number;
      weight_kg: number;
      is_completed: boolean;
    }>(
      'SELECT * FROM `workout_sets` WHERE `workout_exercise_id` = ? ORDER BY `set_number`',
      [ex.id]
    );
    ex.sets = sets;
  }

  workout.exercises = exercises;
  res.json(workout);
});

/**
 * POST /api/workouts
 * Create a new workout with exercises and sets
 */
router.post('/', validate({ body: workoutBody }), async (req, res) => {
  const { name, date, duration_minutes, notes, exercises } = req.body;

  // Create workout
  const result = await execute(
    `INSERT INTO \`workouts\` (\`user_id\`, \`name\`, \`date\`, \`duration_minutes\`, \`notes\`)
     VALUES (?, ?, ?, ?, ?)`,
    [userId, name || null, date, duration_minutes || null, notes || null]
  );

  const workoutId = result.insertId;

  // Add exercises and sets
  for (let i = 0; i < exercises.length; i++) {
    const ex = exercises[i];
    const exResult = await execute(
      `INSERT INTO \`workout_exercises\` (\`workout_id\`, \`exercise_id\`, \`order_index\`)
       VALUES (?, ?, ?)`,
      [workoutId, ex.exercise_id, i]
    );

    const workoutExerciseId = exResult.insertId;

    for (let j = 0; j < ex.sets.length; j++) {
      const set = ex.sets[j];
      await execute(
        `INSERT INTO \`workout_sets\` (\`workout_exercise_id\`, \`set_number\`, \`reps\`, \`weight_kg\`, \`is_completed\`)
         VALUES (?, ?, ?, ?, ?)`,
        [workoutExerciseId, j + 1, set.reps, set.weight_kg, false]
      );
    }
  }

  res.status(201).json({ id: workoutId, message: 'Workout created' });
});

/**
 * PUT /api/workouts/:id
 * Update a workout with exercises and sets (replaces all exercises/sets)
 */
router.put('/:id', validate({ params: workoutIdParams, body: workoutBody }), async (req, res) => {
  const { id } = req.params as { id: string };
  const { name, date, duration_minutes, notes, exercises } = req.body;

  // Verify workout exists and belongs to user
  const existing = await queryOne('SELECT * FROM `workouts` WHERE `id` = ? AND `user_id` = ?', [id, userId]);
  if (!existing) {
    return res.status(404).json({ error: 'Workout not found' });
  }

  // Update workout
  await execute(
    `UPDATE \`workouts\` SET \`name\` = ?, \`date\` = ?, \`duration_minutes\` = ?, \`notes\` = ?
     WHERE \`id\` = ? AND \`user_id\` = ?`,
    [name || null, date, duration_minutes || null, notes || null, id, userId]
  );

  // Delete existing exercises (cascades to sets via FK)
  await execute('DELETE FROM `workout_exercises` WHERE `workout_id` = ?', [id]);

  // Re-insert exercises and sets
  for (let i = 0; i < exercises.length; i++) {
    const ex = exercises[i];
    const exResult = await execute(
      `INSERT INTO \`workout_exercises\` (\`workout_id\`, \`exercise_id\`, \`order_index\`)
       VALUES (?, ?, ?)`,
      [id, ex.exercise_id, i]
    );

    const workoutExerciseId = exResult.insertId;

    for (let j = 0; j < ex.sets.length; j++) {
      const set = ex.sets[j];
      await execute(
        `INSERT INTO \`workout_sets\` (\`workout_exercise_id\`, \`set_number\`, \`reps\`, \`weight_kg\`, \`is_completed\`)
         VALUES (?, ?, ?, ?, ?)`,
        [workoutExerciseId, j + 1, set.reps, set.weight_kg, false]
      );
    }
  }

  res.json({ id: Number(id), message: 'Workout updated' });
});

/**
 * DELETE /api/workouts/:id
 * Delete a workout (cascades to exercises and sets)
 */
router.delete('/:id', validate({ params: workoutIdParams }), async (req, res) => {
  const { id } = req.params as { id: string };

  const result = await execute(
    'DELETE FROM `workouts` WHERE `id` = ? AND `user_id` = ?',
    [id, userId]
  );

  if (result.affectedRows === 0) {
    return res.status(404).json({ error: 'Workout not found' });
  }

  res.json({ message: 'Workout deleted' });
});

export default router;