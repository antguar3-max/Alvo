import { savedNutritionPlan } from './coach/nutrition';
import { foodsOn, totalNutrients } from './food';
import { minutesSlept, sleepOn } from './mind';
import type { Docs } from './types';
import { waterGoal, waterOn } from './water';

/** The adult minimum in the Coach's research (`sleepAdult`). */
const SLEEP_GOAL_HOURS = 7;

export type RingId = 'calories' | 'protein' | 'water' | 'sleep';

export interface Ring {
  id: RingId;
  /** Null when nothing has been logged, for things where zero would be wrong. */
  value: number | null;
  /** Null until there is one. Food goals come from Coach, so its safety limits hold here too. */
  goal: number | null;
  /** How full the ring is, 0 to 1. */
  progress: number;
}

/** A day's food, water and sleep against their goals, outermost ring first. */
export function dailyRings(docs: Docs, date: string): Ring[] {
  const eaten = totalNutrients(foodsOn(docs, date));
  const plan = savedNutritionPlan(docs);
  const night = sleepOn(docs, date);
  const ring = (id: RingId, value: number | null, goal: number | null): Ring => ({
    id,
    value,
    goal,
    progress: goal ? Math.min(1, (value ?? 0) / goal) : 0,
  });
  return [
    ring('calories', eaten.kcal, plan?.calories ?? null),
    ring('protein', eaten.protein, plan?.protein.low ?? null),
    ring('water', waterOn(docs, date), waterGoal(docs)),
    ring('sleep', night ? minutesSlept(night) / 60 : null, SLEEP_GOAL_HOURS),
  ];
}
