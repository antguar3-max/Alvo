import { addDays, dayIndexOf, fromDateKey, startOfWeek, toDateKey } from './dates';
import { getPlan } from './plan';
import { loggedRestDates } from './restDays';
import { finishedSessions } from './sessions';
import type { Docs } from './types';

/** Plans saved before `since` existed count from this date. */
const DEFAULT_SINCE = '2026-12-30';

export interface Streak {
  /** Days trained, or rested and logged, in a row. */
  current: number;
  best: number;
  /** Date keys of planned days that were missed. */
  missed: Set<string>;
}

/**
 * Training or logging a rest day adds to a streak. An empty day, or a rest day that wasn't
 * logged, changes nothing. A missed planned day does, unless that day's workout
 * was done on another day of the same Sunday-to-Saturday week.
 */
export function computeStreak(docs: Docs, now: Date): Streak {
  const sessions = finishedSessions(docs);
  const streak: Streak = { current: 0, best: 0, missed: new Set() };
  const done = new Set([...sessions.map((s) => s.date), ...loggedRestDates(docs)]);
  const first = [...done].sort()[0];
  if (!first) return streak;

  const weekAndDay = (date: Date, day: number) => `${toDateKey(startOfWeek(date))}/${day}`;
  const madeUp = new Set(sessions.map((s) => weekAndDay(fromDateKey(s.date), s.day)));
  const today = toDateKey(now);

  for (let date = fromDateKey(first); toDateKey(date) <= today; date = addDays(date, 1)) {
    const key = toDateKey(date);
    if (done.has(key)) {
      streak.current += 1;
      streak.best = Math.max(streak.best, streak.current);
      continue;
    }
    const day = dayIndexOf(date);
    const plan = getPlan(docs, day);
    const wasPlanned = plan.ex.length > 0 && key >= (plan.since ?? DEFAULT_SINCE);
    if (wasPlanned && key < today && !madeUp.has(weekAndDay(date, day))) {
      streak.current = 0;
      streak.missed.add(key);
    }
  }
  return streak;
}

/** Days trained in each of the last `weeks` weeks, oldest first. */
export function trainedDaysPerWeek(docs: Docs, now: Date, weeks = 8) {
  const days = [...new Set(finishedSessions(docs).map((s) => s.date))];
  return Array.from({ length: weeks }, (_, i) => {
    const start = addDays(startOfWeek(now), -7 * (weeks - 1 - i));
    const from = toDateKey(start);
    const to = toDateKey(addDays(start, 7));
    return {
      label: `${start.getMonth() + 1}/${start.getDate()}`,
      count: days.filter((day) => day >= from && day < to).length,
    };
  });
}
