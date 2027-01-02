import { finishedSessions } from './sessions';
import type { Docs, ExerciseKind, LoggedSet } from './types';

interface Named {
  n: string;
  k: ExerciseKind;
}

/** On assisted machines the weight logged is help, so less is better. */
export const isAssisted = ({ n, k }: Named) => k === 'w' && /assisted/i.test(n);

/** What makes one set better than another: the first number decides, the second breaks ties. */
function score(exercise: Named, { w, r }: LoggedSet): [number, number] {
  const weight = w ?? 0;
  const reps = r ?? 0;
  if (isAssisted(exercise)) return [-weight, reps];
  // A longer distance wins. The same distance in less time wins too.
  if (exercise.k === 'c') return weight ? [weight, -reps] : [0, reps];
  if (exercise.k === 't') return [reps, weight];
  return [weight, reps];
}

function isBetter(exercise: Named, set: LoggedSet, than: LoggedSet): boolean {
  const [a, b] = [score(exercise, set), score(exercise, than)];
  return a[0] === b[0] ? a[1] > b[1] : a[0] > b[0];
}

const bestOf = (exercise: Named, sets: LoggedSet[]): LoggedSet | undefined =>
  sets.reduce<LoggedSet | undefined>(
    (best, set) => (!best || isBetter(exercise, set, best) ? set : best),
    undefined,
  );

export interface ExerciseDay {
  sessionId: string;
  date: string;
  sets: LoggedSet[];
  best: LoggedSet;
}

export interface ExerciseRecord extends Named {
  id: string;
  best: LoggedSet;
  /** When the best set was first done. */
  date: string;
  /** Whether it beat an earlier workout, rather than being the first try. */
  beaten: boolean;
  /** Every workout with this exercise, oldest first. */
  days: ExerciseDay[];
}

/** The best set ever for each exercise, newest record first. */
export function exerciseRecords(docs: Docs): ExerciseRecord[] {
  const records = new Map<string, ExerciseRecord>();
  for (const session of finishedSessions(docs).reverse()) {
    for (const { id, n, k, sets } of session.ex) {
      const best = bestOf({ n, k }, sets);
      if (!best) continue;
      const day = { sessionId: session.id, date: session.date, sets, best };
      const record = records.get(id);
      if (!record) {
        records.set(id, { id, n, k, best, date: session.date, beaten: false, days: [day] });
        continue;
      }
      record.days.push(day);
      if (isBetter(record, best, record.best)) {
        Object.assign(record, { best, date: session.date, beaten: true });
      }
    }
  }
  return [...records.values()].sort(
    (a, b) => b.date.localeCompare(a.date) || Number(b.beaten) - Number(a.beaten),
  );
}

/** Names of exercises whose record went up between two states. First tries don't count. */
export function newRecords(before: Docs, after: Docs): string[] {
  const old = new Map(exerciseRecords(before).map((record) => [record.id, record]));
  return exerciseRecords(after).flatMap((record) => {
    const previous = old.get(record.id);
    return previous && isBetter(record, record.best, previous.best) ? [record.n] : [];
  });
}

export interface Trend {
  title: string;
  unit: string;
  note: string;
  points: { date: string; value: number; set: LoggedSet }[];
}

/**
 * The most weight a set suggests could be lifted once (Epley's formula). It lets extra reps
 * and extra weight show up on the same line.
 */
const oneRepMax = ({ w, r }: LoggedSet) => (w ?? 0) * (r && r > 1 ? 1 + r / 30 : 1);

/** What to draw for an exercise. One point for each workout. */
export function strengthTrend(record: ExerciseRecord): Trend {
  const { k, days } = record;
  const draw = (
    title: string,
    unit: string,
    note: string,
    value: (set: LoggedSet) => number,
    pick = (day: ExerciseDay) => day.best,
  ): Trend => ({
    title,
    unit,
    note,
    points: days.map((day) => {
      const set = pick(day);
      return { date: day.date, value: Math.round(value(set) * 10) / 10, set };
    }),
  });
  const weight = (set: LoggedSet) => set.w ?? 0;
  const reps = (set: LoggedSet) => set.r ?? 0;
  const anyWeight = days.some((day) => day.sets.some((set) => set.w));

  if (isAssisted(record)) {
    return draw('Help from the machine', 'lb', 'Lower is stronger here.', weight);
  }
  if (k === 't') return draw('Longest hold', 'sec', 'Your longest set each workout.', reps);
  if (k === 'c') {
    return anyWeight
      ? draw('Distance', 'mi', 'Your longest distance each workout.', weight)
      : draw('Time', 'min', 'Your longest time each workout.', reps);
  }
  if (k === 'b') {
    return anyWeight
      ? draw('Added weight', 'lb', 'The most weight you added each workout.', weight)
      : draw('Most reps', 'reps', 'Your best set each workout.', reps);
  }
  return draw(
    'Estimated one-rep max',
    'lb',
    'An estimate of the most you could lift once, worked out from your weight and reps. It goes up when either one does.',
    oneRepMax,
    (day) => day.sets.reduce((top, set) => (oneRepMax(set) > oneRepMax(top) ? set : top)),
  );
}
