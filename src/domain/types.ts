/*
 * The shapes saved on the device. Short field names (`k`, `n`, `w`, `r`) come from the
 * original app. Existing saved data uses them, so renaming one needs a migration.
 */

export const CATEGORIES = [
  'Chest',
  'Back',
  'Shoulders',
  'Biceps',
  'Triceps',
  'Quads',
  'Hamstrings',
  'Glutes',
  'Calves',
  'Core',
  'Forearms',
  'Full body',
  'Cardio',
] as const;
export type Category = (typeof CATEGORIES)[number];

/** w = weight and reps, b = bodyweight reps, t = timed hold, c = cardio */
export type ExerciseKind = 'w' | 'b' | 't' | 'c';

/** 0 is Monday, 6 is Sunday, even though screens list Sunday first. */
export type DayIndex = 0 | 1 | 2 | 3 | 4 | 5 | 6;

export interface PlannedExercise {
  id: string;
  n: string;
  k: ExerciseKind;
  sets: number;
  /** A target such as "8-12": reps, seconds for holds, minutes for cardio. */
  reps: string;
  /** Only used by cardio, where it is miles. */
  weight: string;
}

export interface PlanDoc {
  k: 'plan';
  day: DayIndex;
  name: string;
  /** The date this day first got exercises. Earlier days can't count as missed. */
  since?: string;
  ex: PlannedExercise[];
}

/** `w` is pounds (miles for cardio). `r` is reps (seconds for holds, minutes for cardio). */
export interface LoggedSet {
  w: number | null;
  r: number | null;
  /** Ticked. Only present while the workout is in progress. */
  d?: boolean;
}

export interface SessionExercise {
  id: string;
  n: string;
  k: ExerciseKind;
  reps: string;
  weight: string;
  /** Planned number of sets. */
  goal: number;
  sets: LoggedSet[];
}

export interface SessionDoc {
  k: 'session';
  day: DayIndex;
  date: string;
  name: string;
  start: number;
  /** null while the workout is in progress. */
  end: number | null;
  ex: SessionExercise[];
}

export interface CustomExerciseDoc {
  k: 'x';
  n: string;
  c: Category;
  kind: ExerciseKind;
}

export interface ProfileDoc {
  k: 'profile';
  name: string;
  weight: string;
  ft: string;
  inch: string;
  target: string;
  goals: string[];
  goal: string;
}

export interface SettingsDoc {
  k: 'settings';
  /** Rest timer seconds by exercise id. */
  rest?: Record<string, number>;
}

/** Every saved document, by id: `plan-0`…`plan-6`, `s-<ms>`, `x-<ms>`, `profile`, `settings`. */
export type Doc = PlanDoc | SessionDoc | CustomExerciseDoc | ProfileDoc | SettingsDoc;
export type Docs = Record<string, Doc>;

export type Session = SessionDoc & { id: string };
export type FinishedSession = Session & { end: number };

export interface LibraryExercise {
  id: string;
  name: string;
  equipment: string;
  kind: ExerciseKind;
  category: Category;
}
