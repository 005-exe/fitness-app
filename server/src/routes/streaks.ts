/**
 * Streaks routes - get streak data, add/remove rest days.
 */

import { Router } from 'express';
import { validate } from '../middleware/validate.js';
import { z } from 'zod';
import { getStreakData, addRestDay, removeRestDay } from '../utils/streak.js';

const router = Router();

const userId = 1; // Hardcoded for now

const restDayBody = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
});

const restDayQuery = z.object({
  date_from: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  date_to: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
});

/**
 * GET /api/streaks
 * Get current streak, longest streak, last active date
 */
router.get('/', async (_req, res) => {
  const streakData = await getStreakData(userId);
  res.json(streakData);
});

/**
 * GET /api/streaks/rest-days
 * List rest days in a date range (for Dashboard 30-day grid)
 * Query: ?date_from=YYYY-MM-DD&date_to=YYYY-MM-DD
 */
router.get('/rest-days', validate({ query: restDayQuery }), async (req, res) => {
  const { date_from, date_to } = req.query as { date_from?: string; date_to?: string };
  const pool = (await import('../config/db.js')).default;

  let query = 'SELECT date FROM rest_days WHERE user_id = ?';
  const params: (string | number)[] = [userId];

  if (date_from) {
    query += ' AND date >= ?';
    params.push(date_from);
  }
  if (date_to) {
    query += ' AND date <= ?';
    params.push(date_to);
  }
  query += ' ORDER BY date ASC';

  const [rows] = (await pool.execute(query, params)) as unknown as [{ date: string }[], unknown];
  res.json(rows.map((r: { date: string }) => r.date));
});

/**
 * POST /api/streaks/rest-day
 * Mark a day as a rest day (doesn't break streak)
 */
router.post('/rest-day', validate({ body: restDayBody }), async (req, res) => {
  const { date } = req.body;

  // Verify date is not in the future
  const today = new Date().toISOString().split('T')[0];
  if (date > today) {
    return res.status(400).json({ error: 'Cannot mark future dates as rest days' });
  }

  await addRestDay(userId, date);

  // Return updated streak
  const streakData = await getStreakData(userId);
  res.json(streakData);
});

/**
 * DELETE /api/streaks/rest-day?date=YYYY-MM-DD
 * Remove a rest day
 */
router.delete('/rest-day', validate({ query: restDayBody }), async (req, res) => {
  const { date } = req.query as { date: string };

  await removeRestDay(userId, date);

  // Return updated streak
  const streakData = await getStreakData(userId);
  res.json(streakData);
});

export default router;