/**
 * Streaks routes - get streak data, add/remove rest days.
 */

import { Router } from 'express';
import { validate } from '../middleware/validate';
import { z } from 'zod';
import { getStreakData, addRestDay, removeRestDay } from '../utils/streak';

const router = Router();

const userId = 1; // Hardcoded for now

const restDayBody = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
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