import { startOfWeek, toDateKey } from './dates';
import { exerciseLibrary } from './exercises';
import { allSessions } from './sessions';
import type { Category, Docs } from './types';

const FULL_BODY: Category[] = ['Quads', 'Glutes', 'Back', 'Shoulders'];

const musclesOf = (category: Category) => (category === 'Full body' ? FULL_BODY : [category]);

const categoryById = (docs: Docs) =>
  new Map(exerciseLibrary(docs).map((e) => [e.id, e.category] as const));

export type SetsByMuscle = Partial<Record<Category, number>>;

/** Sets done per muscle since Sunday, including ticked sets of a workout in progress. */
export function setsThisWeek(docs: Docs, now: Date): SetsByMuscle {
  const from = toDateKey(startOfWeek(now));
  const categories = categoryById(docs);
  const totals: SetsByMuscle = {};
  for (const session of allSessions(docs)) {
    if (session.date < from) continue;
    for (const exercise of session.ex) {
      const sets = exercise.sets.filter((set) => session.end !== null || set.d).length;
      const category = categories.get(exercise.id);
      if (!sets || !category) continue;
      for (const muscle of musclesOf(category)) {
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

const LOWER: Category[] = ['Quads', 'Hamstrings', 'Glutes', 'Calves'];
const ON_BACK: Category[] = ['Back', 'Hamstrings', 'Glutes'];
const ON_FRONT: Category[] = ['Chest', 'Biceps', 'Quads', 'Core'];

/** The muscles some exercises train, and the part of the body that shows them best. */
export function workoutFocus(docs: Docs, exercises: { id: string }[]) {
  const categories = categoryById(docs);
  const trained = exercises
    .flatMap(({ id }) => categories.get(id) ?? [])
    .flatMap(musclesOf)
    .filter((muscle) => muscle !== 'Cardio');
  const count = (group: Category[]) => trained.filter((muscle) => group.includes(muscle)).length;
  return {
    muscles: [...new Set(trained)],
    side: count(ON_BACK) > count(ON_FRONT) ? ('back' as const) : ('front' as const),
    crop: count(LOWER) * 2 > trained.length ? ('lower' as const) : ('upper' as const),
  };
}
