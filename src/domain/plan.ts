import { toDateKey } from './dates';
import { parseNumber } from './format';
import type { DayIndex, Docs, LibraryExercise, PlanDoc, PlannedExercise } from './types';

export const MAX_SETS = 20;

export const planId = (day: DayIndex) => `plan-${day}`;

export function getPlan(docs: Docs, day: DayIndex): PlanDoc {
  const doc = docs[planId(day)];
  return doc?.k === 'plan' ? doc : { k: 'plan', day, name: '', ex: [] };
}

export const isPlanned = (docs: Docs, day: DayIndex) => getPlan(docs, day).ex.length > 0;

/** What to save for a plan: keeps `since` right, and null (delete) once nothing is left in it. */
export function toSavedPlan(plan: PlanDoc, now: Date): PlanDoc | null {
  const { since, rest, ...kept } = plan;
  if (plan.ex.length) return { ...kept, since: since ?? toDateKey(now) };
  if (rest) return { ...kept, rest };
  return plan.name ? kept : null;
}

export function newPlannedExercise(
  exercise: Pick<LibraryExercise, 'id' | 'name' | 'kind'>,
): PlannedExercise {
  const { id, name, kind } = exercise;
  const reps = kind === 'c' ? '20' : kind === 't' ? '45' : '8-12';
  return { id, n: name, k: kind, sets: kind === 'c' ? 1 : 3, reps, weight: '' };
}

export function addExercise(plan: PlanDoc, exercise: PlannedExercise): PlanDoc {
  return { ...plan, ex: [...plan.ex, exercise] };
}

export function removeExercise(plan: PlanDoc, exerciseId: string): PlanDoc {
  return { ...plan, ex: plan.ex.filter((e) => e.id !== exerciseId) };
}

export function moveExerciseUp(plan: PlanDoc, index: number): PlanDoc {
  const ex = [...plan.ex];
  const [moved] = ex.splice(index, 1);
  if (!moved || index < 1) return plan;
  ex.splice(index - 1, 0, moved);
  return { ...plan, ex };
}

export function updateExercise(
  plan: PlanDoc,
  index: number,
  change: Partial<Pick<PlannedExercise, 'sets' | 'reps' | 'weight'>>,
): PlanDoc {
  return { ...plan, ex: plan.ex.map((e, i) => (i === index ? { ...e, ...change } : e)) };
}

/** Reads a set count from user input, always 1 to MAX_SETS. */
export function parseSetCount(value: unknown): number {
  return Math.min(MAX_SETS, Math.max(1, Math.round(parseNumber(value) || 1)));
}
