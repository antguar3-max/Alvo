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
  /** A chosen rest day. Only on days without exercises. */
  rest?: boolean;
  ex: PlannedExercise[];
}

/** A rest day that was logged. */
export interface RestDoc {
  k: 'rest';
  date: string;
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
  /** Water goal in ounces a day. */
  water?: number;
}

export type CoachGoal = 'lose' | 'build' | 'recomp' | 'strength' | 'health';
export type Experience = 'new' | 'some' | 'advanced';
export type DailyActivity = 'sitting' | 'mixed' | 'standing' | 'labor';
export type SoreArea = 'shoulders' | 'elbows' | 'back' | 'knees';

/** Answers to the coach questionnaire. Weight, height and goal weight live in the profile. */
export interface CoachDoc {
  k: 'coach';
  goal: CoachGoal;
  sex: 'm' | 'f';
  age: number;
  experience: Experience;
  /** Days a week available to train. */
  days: number;
  activity: DailyActivity;
  /** Minutes of cardio a week. */
  cardio: number;
  /** Hours a night. */
  sleep: number;
  /** Meals a day with a solid serving of protein. */
  proteinMeals: number;
  /** Muscles to bring up. */
  focus: Category[];
  sore: SoreArea[];
  creatine: boolean;
  /** A health answer that means a doctor should set the numbers. Which one is not stored. */
  caution: boolean;
  /** Weigh-ins before this date were made under other targets, so they don't count. */
  since: string;
  /** Calories added to the formula's estimate after checking it against the scale. */
  adjust: number;
}

export interface WeighInsDoc {
  k: 'weigh';
  /** Pounds by date key. */
  log: Record<string, number>;
}

export const MEALS = ['breakfast', 'lunch', 'dinner', 'snacks'] as const;
export type Meal = (typeof MEALS)[number];

export interface FoodEntry {
  id: string;
  meal: Meal;
  name: string;
  kcal: number;
  /** Grams. */
  protein: number;
  carbs: number;
  fat: number;
}

/** Everything eaten on one date. */
export interface FoodDayDoc {
  k: 'food';
  date: string;
  foods: FoodEntry[];
}

/** Water drunk on one date: ounces, one number for each drink. */
export interface WaterDoc {
  k: 'water';
  date: string;
  oz: number[];
}

/** 1 is worst, 5 is best. */
export type Rating = 1 | 2 | 3 | 4 | 5;

/** One night, filed under the date of the morning. */
export interface SleepDoc {
  k: 'sleep';
  date: string;
  /** Times as HH:MM on a 24 hour clock. */
  bed: string;
  wake: string;
  rested: Rating;
}

export interface JournalDoc {
  k: 'journal';
  date: string;
  mood: Rating | null;
  text: string;
}

/**
 * Every saved document, by id: `plan-0`…`plan-6`, `s-<ms>`, `r-<date>`, `f-<date>`, `w-<date>`, `z-<date>`, `j-<date>`, `x-<ms>`, `profile`, `settings`,
 * `coach`, `weigh-ins`.
 */
export type Doc =
  | PlanDoc
  | RestDoc
  | SessionDoc
  | CustomExerciseDoc
  | ProfileDoc
  | SettingsDoc
  | CoachDoc
  | WeighInsDoc
  | FoodDayDoc
  | WaterDoc
  | SleepDoc
  | JournalDoc;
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
