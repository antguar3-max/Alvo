import type { DayIndex } from './types';

export const DAY_NAMES = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
] as const;

/** The order days appear on screen: Sunday first. */
export const WEEK_ORDER: DayIndex[] = [6, 0, 1, 2, 3, 4, 5];

/** Local date as YYYY-MM-DD. These strings sort and compare in date order. */
export function toDateKey(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

export function fromDateKey(key: string): Date {
  const [year = 0, month = 1, day = 1] = key.split('-').map(Number);
  return new Date(year, month - 1, day);
}

/** A real date written as YYYY-MM-DD, or undefined. */
export function parseDateKey(text: string | null | undefined): string | undefined {
  return text && toDateKey(fromDateKey(text)) === text ? text : undefined;
}

export function addDays(date: Date, days: number): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
}

export function dayIndexOf(date: Date): DayIndex {
  return ((date.getDay() + 6) % 7) as DayIndex;
}

/** The Sunday that starts the week containing `date`. */
export function startOfWeek(date: Date): Date {
  return addDays(date, -date.getDay());
}

/** The date of `day` in the Sunday-to-Saturday week containing `now`. */
export function dateInWeek(day: DayIndex, now: Date): Date {
  return addDays(startOfWeek(now), (day + 1) % 7);
}

export function formatShortDate(key: string): string {
  return fromDateKey(key).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}
