import { WEEK_ORDER } from '../dates';
import { exerciseLibrary } from '../exercises';
import { getPlan } from '../plan';
import type {
  Category,
  CoachDoc,
  DayIndex,
  Docs,
  LibraryExercise,
  PlannedExercise,
  SoreArea,
} from '../types';

/** The muscles the coach sets weekly targets for. */
export const COACHED_MUSCLES = [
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
] as const satisfies readonly Category[];
export type CoachedMuscle = (typeof COACHED_MUSCLES)[number];

/** Muscles that help on a lift. Each helping set counts as half. The first match wins. */
const HELPERS: [match: RegExp, category: Category, muscles: CoachedMuscle[]][] = [
  [/press|push-up|dip/i, 'Chest', ['Triceps', 'Shoulders']],
  [/deadlift|rack pull/i, 'Back', ['Glutes', 'Hamstrings']],
  [/back extension/i, 'Back', ['Glutes', 'Hamstrings']],
  [/row|pulldown|pull-up|chin-up/i, 'Back', ['Biceps']],
  [/press/i, 'Shoulders', ['Triceps']],
  [/close-grip|dip|jm press/i, 'Triceps', ['Chest']],
  [/squat|press|lunge|step-up/i, 'Quads', ['Glutes']],
  [/deadlift|good morning/i, 'Hamstrings', ['Glutes']],
  [/thrust|bridge|deadlift|pull-through/i, 'Glutes', ['Hamstrings']],
];
/** Works the arms' stretch or the lats alone, with little help from other muscles. */
const NO_HELPERS = /straight-arm/i;

function helpers(exercise: LibraryExercise): CoachedMuscle[] {
  if (NO_HELPERS.test(exercise.name)) return [];
  return (
    HELPERS.find(([match, c]) => c === exercise.category && match.test(exercise.name))?.[2] ?? []
  );
}

/** Planned sets a week for each muscle, counting helping sets as half. */
export function plannedWeeklySets(docs: Docs): Record<CoachedMuscle, number> {
  const library = new Map(exerciseLibrary(docs).map((e) => [e.id, e]));
  const totals = Object.fromEntries(COACHED_MUSCLES.map((m) => [m, 0])) as Record<
    CoachedMuscle,
    number
  >;
  const add = (muscle: string, sets: number) => {
    if (muscle in totals) totals[muscle as CoachedMuscle] += sets;
  };
  for (const day of WEEK_ORDER) {
    for (const planned of getPlan(docs, day).ex) {
      const exercise = library.get(planned.id);
      if (!exercise) continue;
      if (exercise.category === 'Full body') {
        for (const muscle of ['Quads', 'Glutes', 'Back', 'Shoulders']) add(muscle, planned.sets);
        continue;
      }
      add(exercise.category, planned.sets);
      for (const muscle of helpers(exercise)) add(muscle, planned.sets / 2);
    }
  }
  return totals;
}

/**
 * Weekly sets to aim for. Research shows more sets build more muscle with shrinking returns,
 * not one right number, so these are starting points on that curve.
 */
export function targetSets(answers: CoachDoc, muscle: CoachedMuscle): number {
  const growing = answers.goal === 'build' || answers.goal === 'recomp';
  const base = growing
    ? { new: 6, some: 10, advanced: 12 }[answers.experience]
    : { new: 6, some: 8, advanced: 8 }[answers.experience];
  const small = muscle === 'Calves' || muscle === 'Core';
  return (small ? Math.min(base, 6) : base) + (answers.focus.includes(muscle) ? 4 : 0);
}

const SORE_AVOID: Record<SoreArea, RegExp> = {
  shoulders: /overhead press|barbell press|push press|upright row|dip|barbell bench|pullover/i,
  elbows: /skull|overhead.*extension|close-grip bench|jm press|dip/i,
  back: /deadlift|rack pull|barbell row|pendlay|good morning|back squat|front squat|clean/i,
  knees: /squat|lunge|step-up|leg extension/i,
};

export const stressesSoreArea = (name: string, sore: SoreArea[]) =>
  sore.some((area) => SORE_AVOID[area].test(name));

/** Exercises the coach offers first, by library id. */
export const PICKS: Record<CoachedMuscle, string[]> = {
  Chest: ['incline-dumbbell-press', 'machine-chest-press', 'cable-crossover', 'pec-deck'],
  Back: ['lat-pulldown', 'chest-supported-row', 'seated-cable-row', 'neutral-grip-pulldown'],
  Shoulders: ['dumbbell-lateral-raise', 'reverse-pec-deck', 'machine-shoulder-press', 'face-pull'],
  Biceps: ['incline-dumbbell-curl', 'cable-curl', 'hammer-curl'],
  Triceps: ['overhead-cable-extension', 'rope-pushdown', 'triceps-pushdown', 'single-arm-pushdown'],
  Quads: ['leg-press', 'leg-extension', 'hack-squat', 'bulgarian-split-squat'],
  Hamstrings: ['seated-leg-curl', 'romanian-deadlift', 'lying-leg-curl'],
  Glutes: ['machine-hip-thrust', 'barbell-hip-thrust', 'hip-abduction-machine'],
  Calves: ['standing-calf-raise', 'seated-calf-raise', 'leg-press-calf-raise'],
  Core: ['cable-crunch', 'hanging-knee-raise', 'plank'],
};

export interface MuscleStatus {
  muscle: CoachedMuscle;
  planned: number;
  target: number;
  /** Exercises to consider, when at least one more would help. */
  suggestions: LibraryExercise[];
}

/** AG's rule: two sets per exercise. */
export const SETS_PER_EXERCISE = 2;

/** Every muscle against its target, the ones furthest behind first. */
export function muscleStatus(docs: Docs, answers: CoachDoc): MuscleStatus[] {
  const planned = plannedWeeklySets(docs);
  const library = new Map(exerciseLibrary(docs).map((e) => [e.id, e]));
  const inPlan = new Set(WEEK_ORDER.flatMap((day) => getPlan(docs, day).ex.map((e) => e.id)));
  return COACHED_MUSCLES.map((muscle) => {
    const target = targetSets(answers, muscle);
    const missing = Math.ceil((target - planned[muscle]) / SETS_PER_EXERCISE);
    const suggestions = PICKS[muscle]
      .flatMap((id) => library.get(id) ?? [])
      .filter((e) => !inPlan.has(e.id) && !stressesSoreArea(e.name, answers.sore))
      .slice(0, Math.max(0, Math.min(3, missing)));
    return { muscle, planned: planned[muscle], target, suggestions };
  }).sort((a, b) => a.planned / a.target - b.planned / b.target);
}

/** Planned exercises that load an area the user said is sore. */
export function exercisesToWatch(docs: Docs, sore: SoreArea[]): string[] {
  const names = WEEK_ORDER.flatMap((day) => getPlan(docs, day).ex.map((e) => e.n));
  return [...new Set(names)].filter((name) => stressesSoreArea(name, sore));
}

export const plannedDays = (docs: Docs) =>
  WEEK_ORDER.filter((day) => getPlan(docs, day).ex.length > 0);

/**
 * The day to offer first for a new exercise: one already training that muscle, then a short
 * day, then a free day if there are training days left. The user can always pick another.
 */
export function suggestDay(docs: Docs, muscle: CoachedMuscle, answers: CoachDoc): DayIndex {
  const categories = new Map(exerciseLibrary(docs).map((e) => [e.id, e.category]));
  const size = (day: DayIndex) => getPlan(docs, day).ex.length;
  const days = plannedDays(docs).sort((a, b) => size(a) - size(b));
  const sameMuscle = days.find(
    (day) => size(day) < 7 && getPlan(docs, day).ex.some((e) => categories.get(e.id) === muscle),
  );
  const short = days.find((day) => size(day) < 4);
  const free =
    days.length < answers.days
      ? WEEK_ORDER.find((day) => !days.includes(day) && !getPlan(docs, day).rest)
      : undefined;
  return sameMuscle ?? short ?? free ?? days[0] ?? 0;
}

const COMPOUND = /press|squat|row|pulldown|deadlift|thrust/i;

export function coachExercise(exercise: LibraryExercise, answers: CoachDoc): PlannedExercise {
  const heavy = answers.goal === 'strength' && COMPOUND.test(exercise.name);
  return {
    id: exercise.id,
    n: exercise.name,
    k: exercise.kind,
    sets: SETS_PER_EXERCISE,
    reps: exercise.kind === 't' ? '45' : heavy ? '5-8' : '8-12',
    weight: '',
  };
}
