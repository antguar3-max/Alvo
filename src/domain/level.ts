import { finishedSessions } from './sessions';
import { computeStreak } from './streak';
import type { Docs, Meal } from './types';

/*
 * XP, levels and achievements are worked out from what was logged and never saved, so past
 * logs count, devices always agree, and deleting a log takes its XP back.
 */

export const WORKOUT_XP = 100;
export const MEAL_XP = 20;
/** For logging a night or a journal entry. What was logged never matters. */
export const CHECK_IN_XP = 20;

/** Going from level 1 to 2 takes 200 XP, and each level after takes 50 more than the last. */
const FIRST_STEP = 200;
const STEP_GROWTH = 50;

export interface Level {
  level: number;
  /** XP earned since reaching this level. */
  into: number;
  /** XP this level takes from start to finish. */
  size: number;
}

export function levelFromXp(xp: number): Level {
  let level = 1;
  let into = xp;
  let size = FIRST_STEP;
  while (into >= size) {
    into -= size;
    size += STEP_GROWTH;
    level += 1;
  }
  return { level, into, size };
}

/** Counts that can only be raised by training or logging, never by how much was eaten. */
interface Tally {
  /** Days with a workout. A second workout the same day adds nothing, so rest isn't punished. */
  workoutDays: number;
  /** Breakfast, lunch, dinner and snacks each count once a day, however many foods are in them. */
  meals: number;
  foodDays: number;
  /** Days with breakfast, lunch and dinner all tracked. */
  fullDays: number;
  bestStreak: number;
  nights: number;
  entries: number;
}

const MAIN_MEALS: Meal[] = ['breakfast', 'lunch', 'dinner'];

function tally(docs: Docs, now: Date): Tally {
  const trained = finishedSessions(docs).filter((s) => s.ex.length > 0);
  const days = Object.values(docs).flatMap((doc) =>
    doc.k === 'food' && doc.foods.length ? [new Set(doc.foods.map((f) => f.meal))] : [],
  );
  return {
    workoutDays: new Set(trained.map((s) => s.date)).size,
    meals: days.reduce((total, meals) => total + meals.size, 0),
    foodDays: days.length,
    fullDays: days.filter((meals) => MAIN_MEALS.every((meal) => meals.has(meal))).length,
    bestStreak: computeStreak(docs, now).best,
    nights: Object.values(docs).filter((doc) => doc.k === 'sleep').length,
    entries: Object.values(docs).filter((doc) => doc.k === 'journal').length,
  };
}

export type AchievementGroup = 'Workouts' | 'Streak' | 'Food' | 'Mind';

interface AchievementRule {
  id: string;
  group: AchievementGroup;
  name: string;
  /** What to do to get it. */
  task: string;
  count: keyof Tally;
  goal: number;
}

const RULES: AchievementRule[] = [
  {
    id: 'workout-1',
    group: 'Workouts',
    name: 'Day one',
    task: 'Finish a workout',
    count: 'workoutDays',
    goal: 1,
  },
  {
    id: 'workout-10',
    group: 'Workouts',
    name: 'Double digits',
    task: 'Work out on 10 days',
    count: 'workoutDays',
    goal: 10,
  },
  {
    id: 'workout-50',
    group: 'Workouts',
    name: 'Iron habit',
    task: 'Work out on 50 days',
    count: 'workoutDays',
    goal: 50,
  },
  {
    id: 'workout-100',
    group: 'Workouts',
    name: 'The hundred',
    task: 'Work out on 100 days',
    count: 'workoutDays',
    goal: 100,
  },
  {
    id: 'streak-3',
    group: 'Streak',
    name: 'Warming up',
    task: 'Reach a 3 day streak',
    count: 'bestStreak',
    goal: 3,
  },
  {
    id: 'streak-7',
    group: 'Streak',
    name: 'On fire',
    task: 'Reach a 7 day streak',
    count: 'bestStreak',
    goal: 7,
  },
  {
    id: 'streak-30',
    group: 'Streak',
    name: 'Locked in',
    task: 'Reach a 30 day streak',
    count: 'bestStreak',
    goal: 30,
  },
  {
    id: 'streak-100',
    group: 'Streak',
    name: 'Unbroken',
    task: 'Reach a 100 day streak',
    count: 'bestStreak',
    goal: 100,
  },
  {
    id: 'food-1',
    group: 'Food',
    name: 'First bite',
    task: 'Track a meal',
    count: 'meals',
    goal: 1,
  },
  {
    id: 'food-full',
    group: 'Food',
    name: 'Full plate',
    task: 'Track breakfast, lunch and dinner in one day',
    count: 'fullDays',
    goal: 1,
  },
  {
    id: 'food-7',
    group: 'Food',
    name: 'Week of fuel',
    task: 'Track food on 7 days',
    count: 'foodDays',
    goal: 7,
  },
  {
    id: 'food-30',
    group: 'Food',
    name: 'Month of fuel',
    task: 'Track food on 30 days',
    count: 'foodDays',
    goal: 30,
  },
  {
    id: 'sleep-1',
    group: 'Mind',
    name: 'Lights out',
    task: 'Log a night of sleep',
    count: 'nights',
    goal: 1,
  },
  {
    id: 'sleep-7',
    group: 'Mind',
    name: 'Sleep study',
    task: 'Log 7 nights of sleep',
    count: 'nights',
    goal: 7,
  },
  {
    id: 'journal-1',
    group: 'Mind',
    name: 'Dear diary',
    task: 'Make a journal entry',
    count: 'entries',
    goal: 1,
  },
  {
    id: 'journal-7',
    group: 'Mind',
    name: 'Clear head',
    task: 'Make journal entries on 7 days',
    count: 'entries',
    goal: 7,
  },
];

export interface Achievement extends Omit<AchievementRule, 'count'> {
  /** How far along, never past the goal. */
  done: number;
  unlocked: boolean;
}

export interface Progress extends Level {
  xp: number;
  achievements: Achievement[];
}

export function getProgress(docs: Docs, now: Date): Progress {
  const counts = tally(docs, now);
  const xp =
    counts.workoutDays * WORKOUT_XP +
    counts.meals * MEAL_XP +
    (counts.nights + counts.entries) * CHECK_IN_XP;
  return {
    xp,
    ...levelFromXp(xp),
    achievements: RULES.map(({ count, ...rule }) => ({
      ...rule,
      done: Math.min(counts[count], rule.goal),
      unlocked: counts[count] >= rule.goal,
    })),
  };
}

export interface Reward {
  xp: number;
  /** The new level, if one was reached. */
  level: number | null;
  unlocked: string[];
}

/** What a change earned, or null for nothing. */
export function rewardBetween(before: Progress, after: Progress): Reward | null {
  const had = new Set(before.achievements.filter((a) => a.unlocked).map((a) => a.id));
  const reward = {
    xp: Math.max(0, after.xp - before.xp),
    level: after.level > before.level ? after.level : null,
    unlocked: after.achievements.filter((a) => a.unlocked && !had.has(a.id)).map((a) => a.name),
  };
  return reward.xp || reward.unlocked.length ? reward : null;
}
