import type {
  DayIndex,
  ExerciseKind,
  LoggedSet,
  PlanDoc,
  PlannedExercise,
  SessionDoc,
} from '@/domain/types';

export function planned(id: string, change: Partial<PlannedExercise> = {}): PlannedExercise {
  return { id, n: id, k: 'w', sets: 2, reps: '8-12', weight: '', ...change };
}

export function plan(day: DayIndex, change: Partial<PlanDoc> = {}): PlanDoc {
  return { k: 'plan', day, name: '', since: '2027-01-01', ex: [planned('pec-deck')], ...change };
}

/** A finished workout at noon on `date`. */
export function session(
  date: string,
  day: DayIndex,
  sets: LoggedSet[] = [{ w: 100, r: 10 }],
  id = 'pec-deck',
  k: ExerciseKind = 'w',
): SessionDoc {
  const start = new Date(`${date}T12:00:00`).getTime();
  return {
    k: 'session',
    day,
    date,
    name: 'Test',
    start,
    end: start + 3_600_000,
    ex: [{ id, n: id, k, reps: '8-12', weight: '', goal: sets.length, sets }],
  };
}
