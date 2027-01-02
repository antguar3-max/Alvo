import { getProfile } from '../profile';
import type { CoachDoc, CoachGoal, DailyActivity, Docs } from '../types';
import { getAnswers, getBody, weightAtBmi, type Body } from './body';

/** Roughly the energy in a pound of body weight per week, spread over seven days. */
const DAILY_KCAL_PER_WEEKLY_LB = 500;
/** Murphy & Koehler: lean mass gains disappear around this deficit. */
const MAX_DEFICIT = 500;
const MIN_CALORIES = { m: 1500, f: 1200 };
/** Under this BMI the coach won't plan weight loss. */
const LEAN_BMI = 20;
const HEALTHY_BMI = 18.5;

/** Energy used in a day as a multiple of resting energy, before counting training days. */
const ACTIVITY: Record<DailyActivity, number> = {
  sitting: 1.3,
  mixed: 1.45,
  standing: 1.6,
  labor: 1.75,
};

const round = (n: number, step: number) => Math.round(n / step) * step;

/** Mifflin-St Jeor resting energy, in calories a day. */
export function restingCalories(body: Body, { sex, age }: Pick<CoachDoc, 'sex' | 'age'>): number {
  return 10 * body.kg + 6.25 * body.cm - 5 * age + (sex === 'm' ? 5 : -161);
}

/** Why the numbers can't be given or were changed. */
export type NutritionNote = 'too-lean-to-cut' | 'goal-weight-too-low' | 'goal-direction' | 'floor';

export interface NutritionPlan {
  /** What the plan aims for, which can differ from the goal picked. */
  phase: CoachGoal;
  maintenance: number;
  calories: number;
  /** Planned change in pounds a week. Negative when losing. */
  weeklyLb: number;
  /** Grams a day. */
  protein: { low: number; high: number; perMeal: number };
  fatMin: number;
  /** null when there is no goal weight in the direction the plan is heading. */
  weeksToGoal: number | null;
  notes: NutritionNote[];
}

/** Planned weekly change as a fraction of body weight. */
function weeklyRate(phase: CoachGoal, { experience }: CoachDoc, body: Body): number {
  switch (phase) {
    case 'lose':
      return -0.006;
    case 'build':
      return { new: 0.004, some: 0.003, advanced: 0.0015 }[experience];
    case 'recomp':
      return body.bmi >= 25 ? -0.002 : 0;
    case 'strength':
    case 'health':
      return 0;
  }
}

export function planProtein(phase: CoachGoal, body: Body): NutritionPlan['protein'] {
  // Fat tissue needs little protein, so above BMI 30 count weight at BMI 30.
  const kg = Math.min(body.kg, body.kg * (30 / body.bmi));
  const cutting = phase === 'lose' || phase === 'recomp';
  return {
    low: round(kg * (cutting ? 2 : 1.6), 5),
    high: round(kg * (cutting ? 2.4 : 2.2), 5),
    perMeal: round((kg * (cutting ? 2.2 : 1.8)) / 4, 5),
  };
}

/**
 * Daily calories and protein. Returns null when a formula shouldn't set them: under 18, or
 * when a health answer means a doctor should.
 */
export function planNutrition(answers: CoachDoc, body: Body): NutritionPlan | null {
  if (answers.caution || answers.age < 18) return null;
  const notes: NutritionNote[] = [];

  let phase = answers.goal;
  if ((phase === 'lose' || phase === 'recomp') && body.bmi < LEAN_BMI) {
    phase = 'health';
    notes.push('too-lean-to-cut');
  }

  const resting = restingCalories(body, answers);
  const multiplier = ACTIVITY[answers.activity] + 0.02 * answers.days;
  const maintenance = round(resting * multiplier + answers.adjust, 50);

  const wanted = weeklyRate(phase, answers, body) * body.lb * DAILY_KCAL_PER_WEEKLY_LB;
  const floor = Math.max(MIN_CALORIES[answers.sex], resting);
  let calories = maintenance + Math.max(wanted, -MAX_DEFICIT);
  if (wanted < 0 && calories < floor) {
    calories = Math.min(floor, maintenance);
    notes.push('floor');
  }
  calories = round(calories, 50);
  const weeklyLb = wanted === 0 ? 0 : (calories - maintenance) / DAILY_KCAL_PER_WEEKLY_LB;

  let weeksToGoal: number | null = null;
  if (body.goalLb !== null) {
    const change = body.goalLb - body.lb;
    if (body.goalLb < weightAtBmi(HEALTHY_BMI, body.cm)) notes.push('goal-weight-too-low');
    else if (change * weeklyLb > 0) weeksToGoal = Math.ceil(change / weeklyLb);
    else if (change * weeklyLb < 0) notes.push('goal-direction');
  }

  return {
    phase,
    maintenance,
    calories,
    weeklyLb,
    protein: planProtein(phase, body),
    fatMin: round(Math.min(body.kg, body.kg * (30 / body.bmi)) * 0.6, 5),
    weeksToGoal,
    notes,
  };
}

/** The plan from what is saved, or null without answers, body stats or a safe target. */
export function savedNutritionPlan(docs: Docs): NutritionPlan | null {
  const answers = getAnswers(docs);
  const body = getBody(getProfile(docs));
  return answers && body ? planNutrition(answers, body) : null;
}
