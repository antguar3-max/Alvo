import { startOfWeek, toDateKey } from './dates';
import { exerciseLibrary } from './exercises';
import { allSessions } from './sessions';
import type { Category, Docs } from './types';

const FULL_BODY: Category[] = ['Quads', 'Glutes', 'Back', 'Shoulders'];

export type SetsByMuscle = Partial<Record<Category, number>>;

/** Sets done per muscle since Sunday, including ticked sets of a workout in progress. */
export function setsThisWeek(docs: Docs, now: Date): SetsByMuscle {
  const from = toDateKey(startOfWeek(now));
  const categories = new Map(exerciseLibrary(docs).map((e) => [e.id, e.category]));
  const totals: SetsByMuscle = {};
  for (const session of allSessions(docs)) {
    if (session.date < from) continue;
    for (const exercise of session.ex) {
      const sets = exercise.sets.filter((set) => session.end !== null || set.d).length;
      const category = categories.get(exercise.id);
      if (!sets || !category) continue;
      for (const muscle of category === 'Full body' ? FULL_BODY : [category]) {
        totals[muscle] = (totals[muscle] ?? 0) + sets;
      }
    }
  }
  return totals;
}

/** How strongly to colour a muscle: 0 none, 1 for 1–5 sets, 2 for 6–11, 3 for 12 or more. */
export function workLevel(sets = 0): 0 | 1 | 2 | 3 {
  if (!sets) return 0;
  return sets < 6 ? 1 : sets < 12 ? 2 : 3;
}
