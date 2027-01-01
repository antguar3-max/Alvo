import { toDateKey } from './dates';
import type { Docs, PlanDoc, RestDoc } from './types';

/* A rest day is chosen in the plan, then logged on the day. (Rest between sets is in rest.ts.) */

const restId = (date: Date) => `r-${toDateKey(date)}`;

/** Date keys of every rest day logged. */
export const loggedRestDates = (docs: Docs): string[] =>
  Object.values(docs).flatMap((doc) => (doc.k === 'rest' ? [doc.date] : []));

export const isRestLogged = (docs: Docs, date: Date) => restId(date) in docs;

/** The change that logs a rest day, or takes it back. */
export function restLogChange(date: Date, logged: boolean): Record<string, RestDoc | null> {
  return { [restId(date)]: logged ? { k: 'rest', date: toDateKey(date) } : null };
}

/** Makes an empty day a rest day. Adding an exercise or clearing the day ends it. */
export const makeRestDay = (plan: PlanDoc): PlanDoc => ({ ...plan, rest: true });
