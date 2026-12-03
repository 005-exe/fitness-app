/**
 * Schedule routes - get user's weekly workout schedule.
 */

import { Router } from 'express';
import { query } from '../config/db.js';

const router = Router();

const userId = 1; // Hardcoded for now

/**
 * GET /api/schedule
 * Get user's 7-day workout schedule with exercises
 * Returns array of 7 days, each with its exercises
 */
router.get('/', async (_req, res, next) => {
  try {
    // Fetch all program days for the user
    const days = await query<{
      id: number;
      dayOfWeek: number;
      label: string;
      fullLabel: string;
      focus: string;
      isRestDay: number;
      color: string;
      isCustom: number;
    }>(
      `SELECT
         id,
         day_of_week AS dayOfWeek,
         label,
         full_label AS fullLabel,
         focus,
         is_rest_day AS isRestDay,
         color,
         is_custom AS isCustom
       FROM program_days
       WHERE user_id = ?
       ORDER BY day_of_week ASC`,
      [userId]
    );

    // If no schedule exists, return empty array (Flutter handles empty)
    if (days.length === 0) {
      return res.json([]);
    }

    // Fetch exercises for all days in one query
    const dayIds = days.map((d) => d.id);
    const placeholders = dayIds.map(() => '?').join(',');
    const exercises = await query<{
      programDayId: number;
      exerciseId: number;
      name: string;
      sets: number;
      reps: number;
      repsDisplay: string;
      muscleGroup: string;
      equipment: string;
      orderIndex: number;
      isBodyweight: number;
    }>(
      `SELECT
         pe.program_day_id AS programDayId,
         pe.exercise_id AS exerciseId,
         e.name,
         pe.sets,
         pe.reps,
         pe.reps_display AS repsDisplay,
         e.muscle_group AS muscleGroup,
         e.equipment,
         pe.order_index AS orderIndex,
         CASE WHEN e.equipment = 'bodyweight' THEN 1 ELSE 0 END AS isBodyweight
       FROM program_exercises pe
       JOIN exercises e ON pe.exercise_id = e.id
       WHERE pe.program_day_id IN (${placeholders})
       ORDER BY pe.program_day_id ASC, pe.order_index ASC`,
      dayIds
    );

    // Group exercises by day
    const exercisesByDay = new Map<number, Array<{
      exerciseId: number;
      name: string;
      sets: number;
      reps: number;
      repsDisplay: string;
      muscleGroup: string;
      equipment: string;
      orderIndex: number;
      isBodyweight: boolean;
    }>>();
    for (const ex of exercises) {
      const dayId = ex.programDayId;
      if (!exercisesByDay.has(dayId)) {
        exercisesByDay.set(dayId, []);
      }
      exercisesByDay.get(dayId)!.push({
        exerciseId: ex.exerciseId,
        name: ex.name,
        sets: ex.sets,
        reps: ex.reps,
        repsDisplay: ex.repsDisplay,
        muscleGroup: ex.muscleGroup,
        equipment: ex.equipment,
        orderIndex: ex.orderIndex,
        isBodyweight: ex.isBodyweight === 1,
      });
    }

    // Build response matching Flutter's ScheduleDay model
    const response = days.map((day: {
      id: number;
      dayOfWeek: number;
      label: string;
      fullLabel: string;
      focus: string;
      isRestDay: number;
      color: string;
      isCustom: number;
    }) => ({
      dayOfWeek: day.dayOfWeek,
      label: day.label,
      fullLabel: day.fullLabel,
      focus: day.focus,
      isRestDay: !!day.isRestDay,
      color: day.color,
      exercises: exercisesByDay.get(day.id) || [],
      isCustom: !!day.isCustom,
    }));

    res.json(response);
  } catch (err) {
    next(err);
  }
});

export default router;