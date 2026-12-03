/**
 * Streak Calculation Algorithm (Server-side only).
 *
 * ALGORITHM EXPLANATION:
 * =====================
 * A "streak" counts consecutive days where the user was ACTIVE.
 * "Active" means EITHER:
 *   - Logged a workout (workouts table has entry for that date)
 *   - Marked a rest day (rest_days table has entry for that date)
 *
 * A day with NEITHER a workout NOR a rest day = "missed day" = STREAK BREAKS.
 *
 * We walk BACKWARD from today (or the most recent active day).
 * Count consecutive days where (workout_exists OR rest_day_exists).
 * Stop at first day where BOTH are missing.
 * That count = current streak.
 *
 * Longest streak = maximum streak ever achieved (stored/computed separately).
 *
 * EXAMPLES:
 * =========
 * Scenario 1: Workout, Rest, Workout
 *   Mon: workout ✅
 *   Tue: rest day 😴
 *   Wed: workout ✅
 *   Thu: (today, no data yet)
 *   Current streak = 3 (Mon-Wed all active)
 *
 * Scenario 2: Workout, Missed, Workout
 *   Mon: workout ✅
 *   Tue: NOTHING ❌
 *   Wed: workout ✅
 *   Current streak = 1 (only Wed counts; Tue broke it)
 *
 * Scenario 3: Workout, Workout, Rest, Workout
 *   Mon: ✅
 *   Tue: ✅
 *   Wed: 😴
 *   Thu: ✅
 *   Current streak = 4
 *
 * Scenario 4: Rest, Rest, Workout
 *   Mon: 😴
 *   Tue: 😴
 *   Wed: ✅
 *   Current streak = 3
 *
 * Scenario 5: 7 days straight workouts
 *   Mon-Sun: ✅✅✅✅✅✅✅
 *   Current streak = 7
 *
 * IMPLEMENTATION:
 * ===============
 * We query workouts and rest_days for the user, build a Set of active dates,
 * then walk backward from today.
 */

import { query } from '../config/db.js';

export interface StreakResult {
  current_streak: number;
  longest_streak: number;
  last_active_date: string | null;
}

/**
 * Get all active dates (workout OR rest day) for a user.
 * Returns a Set of ISO date strings (YYYY-MM-DD).
 */
export async function getActiveDates(userId: number): Promise<Set<string>> {
  const activeDates = new Set<string>();

  // Get workout dates
  const workoutRows = await query<{ date: string }>(
    `SELECT DATE(\`date\`) as \`date\` FROM \`workouts\` WHERE \`user_id\` = ?`,
    [userId]
  );
  workoutRows.forEach(row => activeDates.add(row.date));

  // Get rest day dates
  const restRows = await query<{ date: string }>(
    `SELECT \`date\` FROM \`rest_days\` WHERE \`user_id\` = ?`,
    [userId]
  );
  restRows.forEach(row => activeDates.add(row.date));

  return activeDates;
}

/**
 * Calculate current streak by walking backward from today.
 */
export function calculateCurrentStreak(activeDates: Set<string>): { streak: number; lastActiveDate: string | null } {
  if (activeDates.size === 0) {
    return { streak: 0, lastActiveDate: null };
  }

  // Start from today, walk backward
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  let streak = 0;
  let lastActiveDate: string | null = null;
  let currentDate = new Date(today);

  // If today is not active, check if yesterday was active (streak could still be ongoing)
  // We check from today backward - if today is inactive but yesterday was active, streak continues from yesterday
  // Actually: streak counts consecutive ACTIVE days ending at the most recent active day
  // If today is inactive, the streak ended yesterday (or earlier)

  // Find the most recent active date
  let mostRecentActive: Date | null = null;
  for (const dateStr of activeDates) {
    const d = new Date(dateStr + 'T00:00:00');
    if (!mostRecentActive || d > mostRecentActive) {
      mostRecentActive = d;
    }
  }

  if (!mostRecentActive) {
    return { streak: 0, lastActiveDate: null };
  }

  lastActiveDate = mostRecentActive.toISOString().split('T')[0];

  // Walk backward from most recent active date
  currentDate = new Date(mostRecentActive);
  while (true) {
    const dateStr = currentDate.toISOString().split('T')[0];
    if (activeDates.has(dateStr)) {
      streak++;
      currentDate.setDate(currentDate.getDate() - 1);
    } else {
      break; // Streak broken
    }
  }

  return { streak, lastActiveDate };
}

/**
 * Calculate longest streak ever achieved.
 * We need to check all historical streaks.
 * For simplicity, we'll compute this by walking through all active dates in chronological order.
 */
export function calculateLongestStreak(activeDates: Set<string>): number {
  if (activeDates.size === 0) return 0;

  // Convert to sorted array of Dates
  const sortedDates = Array.from(activeDates)
    .map(d => new Date(d + 'T00:00:00'))
    .sort((a, b) => a.getTime() - b.getTime());

  let longest = 1;
  let current = 1;

  for (let i = 1; i < sortedDates.length; i++) {
    const prev = sortedDates[i - 1];
    const curr = sortedDates[i];
    const diffDays = (curr.getTime() - prev.getTime()) / (1000 * 60 * 60 * 24);

    if (diffDays === 1) {
      // Consecutive days
      current++;
      longest = Math.max(longest, current);
    } else {
      // Gap - streak broken
      current = 1;
    }
  }

  return longest;
}

/**
 * Main function to get full streak data for a user.
 */
export async function getStreakData(userId: number): Promise<StreakResult> {
  const activeDates = await getActiveDates(userId);
  const { streak: current_streak, lastActiveDate } = calculateCurrentStreak(activeDates);
  const longest_streak = calculateLongestStreak(activeDates);

  return {
    current_streak,
    longest_streak,
    last_active_date: lastActiveDate,
  };
}

/**
 * Add a rest day for a user.
 */
export async function addRestDay(userId: number, date: string): Promise<void> {
  await query(
    `INSERT IGNORE INTO \`rest_days\` (\`user_id\`, \`date\`) VALUES (?, ?)`,
    [userId, date]
  );
}

/**
 * Remove a rest day for a user.
 */
export async function removeRestDay(userId: number, date: string): Promise<void> {
  await query(
    `DELETE FROM \`rest_days\` WHERE \`user_id\` = ? AND \`date\` = ?`,
    [userId, date]
  );
}