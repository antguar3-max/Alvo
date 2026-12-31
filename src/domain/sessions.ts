import { DAY_NAMES, dateInWeek, toDateKey } from './dates';
import { parseNumber } from './format';
import { parseSetCount } from './plan';
import type {
  DayIndex,
  Docs,
  FinishedSession,
  LoggedSet,
  PlanDoc,
  Session,
  SessionDoc,
  SessionExercise,
} from './types';

/* Reading */

/** All workouts, newest first. */
export function allSessions(docs: Docs): Session[] {
  return Object.entries(docs)
    .flatMap(([id, doc]) => (doc.k === 'session' ? [{ ...doc, id }] : []))
    .sort((a, b) => b.start - a.start);
}

export function finishedSessions(docs: Docs): FinishedSession[] {
  return allSessions(docs).filter((s): s is FinishedSession => s.end !== null);
}

export function activeSession(docs: Docs): Session | undefined {
  return allSessions(docs).find((s) => s.end === null);
}

export function getSession(docs: Docs, id: string | undefined): Session | undefined {
  const doc = id ? docs[id] : undefined;
  return id && doc?.k === 'session' ? { ...doc, id } : undefined;
}

/** The finished workout for a day of the current week, if it was done on that day. */
export function finishedThisWeek(docs: Docs, day: DayIndex, now: Date) {
  const date = toDateKey(dateInWeek(day, now));
  return finishedSessions(docs).find((s) => s.day === day && s.date === date);
}

export interface LastPerformance {
  date: string;
  sets: LoggedSet[];
}

/** The most recent finished sets of an exercise from a workout started before `before`. */
export function lastPerformance(
  docs: Docs,
  exerciseId: string,
  before = Infinity,
): LastPerformance | undefined {
  for (const session of finishedSessions(docs)) {
    if (session.start >= before) continue;
    const exercise = session.ex.find((e) => e.id === exerciseId);
    if (exercise) return { date: session.date, sets: exercise.sets };
  }
  return undefined;
}

/** What a blank box stands for: last time's number, else the target. */
export function suggestSet(
  exercise: SessionExercise,
  setIndex: number,
  last: LastPerformance | undefined,
): LoggedSet {
  const previous = last?.sets[setIndex] ?? last?.sets.at(-1);
  return {
    w: previous?.w ?? (exercise.k === 'c' ? parseNumber(exercise.weight) : null),
    r: previous?.r ?? parseNumber(exercise.reps),
  };
}

export const countSets = (session: SessionDoc) =>
  session.ex.reduce((total, e) => total + e.sets.length, 0);

export const countTickedSets = (session: SessionDoc) =>
  session.ex.flatMap((e) => e.sets).filter((set) => set.d).length;

export const isExerciseDone = (exercise: SessionExercise) => exercise.sets.every((set) => set.d);

/** Pounds times reps over weighted and bodyweight sets. */
export function volume(session: SessionDoc): number {
  return session.ex
    .filter((e) => e.k === 'w' || e.k === 'b')
    .flatMap((e) => e.sets)
    .reduce((total, set) => total + (set.w ?? 0) * (set.r ?? 0), 0);
}

/* Changing: each returns a new session and leaves the original alone. */

const emptySet = (): LoggedSet => ({ w: null, r: null, d: false });

export function startSession(plan: PlanDoc, now: Date): SessionDoc {
  return {
    k: 'session',
    day: plan.day,
    date: toDateKey(now),
    name: plan.name || DAY_NAMES[plan.day],
    start: now.getTime(),
    end: null,
    ex: plan.ex.map((e) => {
      const goal = parseSetCount(e.sets);
      return { ...e, goal, sets: Array.from({ length: goal }, emptySet) };
    }),
  };
}

function updateSets(
  session: SessionDoc,
  exerciseIndex: number,
  change: (sets: LoggedSet[]) => LoggedSet[],
): SessionDoc {
  return {
    ...session,
    ex: session.ex.map((e, i) => (i === exerciseIndex ? { ...e, sets: change(e.sets) } : e)),
  };
}

export function updateSet(
  session: SessionDoc,
  exerciseIndex: number,
  setIndex: number,
  change: Partial<LoggedSet>,
): SessionDoc {
  return updateSets(session, exerciseIndex, (sets) =>
    sets.map((set, i) => (i === setIndex ? { ...set, ...change } : set)),
  );
}

export const addSet = (session: SessionDoc, exerciseIndex: number) =>
  updateSets(session, exerciseIndex, (sets) => [...sets, emptySet()]);

export const removeLastSet = (session: SessionDoc, exerciseIndex: number) =>
  updateSets(session, exerciseIndex, (sets) => (sets.length > 1 ? sets.slice(0, -1) : sets));

export type TickResult =
  | { ok: true; session: SessionDoc; ticked: boolean }
  /** The set can't be ticked until this number is entered. */
  | { ok: false; missing: 'w' | 'r' };

/** Ticks or unticks a set. Ticking fills blank boxes with their suggestion first. */
export function toggleSet(
  session: SessionDoc,
  exerciseIndex: number,
  setIndex: number,
  last: LastPerformance | undefined,
): TickResult {
  const exercise = session.ex[exerciseIndex];
  const set = exercise?.sets[setIndex];
  if (!exercise || !set) return { ok: true, session, ticked: false };
  if (set.d) {
    return {
      ok: true,
      session: updateSet(session, exerciseIndex, setIndex, { d: false }),
      ticked: false,
    };
  }
  const suggestion = suggestSet(exercise, setIndex, last);
  const w = set.w ?? suggestion.w;
  const r = set.r ?? suggestion.r;
  if (exercise.k === 'w' && w === null) return { ok: false, missing: 'w' };
  if (r === null) return { ok: false, missing: 'r' };
  return {
    ok: true,
    session: updateSet(session, exerciseIndex, setIndex, { w, r, d: true }),
    ticked: true,
  };
}

/** Ends a workout, keeping only ticked sets and the exercises that have one. */
export function finishSession(session: SessionDoc, now: Date): SessionDoc {
  return {
    ...session,
    end: now.getTime(),
    ex: session.ex
      .map((e) => ({ ...e, sets: e.sets.filter((set) => set.d).map(({ w, r }) => ({ w, r })) }))
      .filter((e) => e.sets.length > 0),
  };
}
