/**
 * Date utilities using dayjs (lightweight, immutable).
 * All dates stored as ISO strings 'YYYY-MM-DD' in database.
 */

import dayjs from 'dayjs';

/** Format: 'YYYY-MM-DD' for database storage */
export const DATE_FORMAT = 'YYYY-MM-DD';

/** Get today's date as ISO string (YYYY-MM-DD) */
export function today(): string {
  return dayjs().format(DATE_FORMAT);
}

/** Get tomorrow's date as ISO string */
export function tomorrow(): string {
  return dayjs().add(1, 'day').format(DATE_FORMAT);
}

/** Get yesterday's date as ISO string */
export function yesterday(): string {
  return dayjs().subtract(1, 'day').format(DATE_FORMAT);
}

/** Add days to a date string */
export function addDays(dateStr: string, days: number): string {
  return dayjs(dateStr).add(days, 'day').format(DATE_FORMAT);
}

/** Subtract days from a date string */
export function subDays(dateStr: string, days: number): string {
  return dayjs(dateStr).subtract(days, 'day').format(DATE_FORMAT);
}

/** Check if dateStr is today */
export function isToday(dateStr: string): boolean {
  return dayjs(dateStr).isSame(dayjs(), 'day');
}

/** Check if dateStr is in the past (before today) */
export function isPast(dateStr: string): boolean {
  return dayjs(dateStr).isBefore(dayjs(), 'day');
}

/** Check if dateStr is in the future (after today) */
export function isFuture(dateStr: string): boolean {
  return dayjs(dateStr).isAfter(dayjs(), 'day');
}

/** Format date for display (e.g., 'Mon, Jan 15') */
export function formatDisplay(dateStr: string): string {
  return dayjs(dateStr).format('ddd, MMM D');
}

/** Format date for full display (e.g., 'Monday, January 15, 2024') */
export function formatFull(dateStr: string): string {
  return dayjs(dateStr).format('dddd, MMMM D, YYYY');
}

/** Get array of last N days including today (newest first) */
export function getLastNDays(n: number): string[] {
  const days: string[] = [];
  for (let i = 0; i < n; i++) {
    days.push(dayjs().subtract(i, 'day').format(DATE_FORMAT));
  }
  return days;
}

/** Get start of week (Monday) for a given date */
export function startOfWeek(dateStr: string): string {
  return dayjs(dateStr).startOf('week').add(1, 'day').format(DATE_FORMAT); // Monday
}

/** Get end of week (Sunday) for a given date */
export function endOfWeek(dateStr: string): string {
  return dayjs(dateStr).endOf('week').format(DATE_FORMAT); // Sunday
}

/** Compare two date strings (for sorting) */
export function compareDates(a: string, b: string): number {
  return dayjs(a).diff(dayjs(b));
}

/** Validate date string format */
export function isValidDate(dateStr: string): boolean {
  return dayjs(dateStr, DATE_FORMAT, true).isValid();
}