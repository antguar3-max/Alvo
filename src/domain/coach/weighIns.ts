import { addDays, toDateKey } from '../dates';
import type { CoachDoc, Docs, WeighInsDoc } from '../types';
import type { NutritionPlan } from './nutrition';

const DAY_MS = 86_400_000;
const WINDOW_DAYS = 28;
const MIN_SPAN_DAYS = 14;
const MIN_ENTRIES = 4;
const MAX_STEP = 200;

export function getWeighIns(docs: Docs): WeighInsDoc {
  const doc = docs['weigh-ins'];
  return doc?.k === 'weigh' ? doc : { k: 'weigh', log: {} };
}

/** Newest first. */
export const weighInList = ({ log }: WeighInsDoc) =>
  Object.entries(log)
    .map(([date, lb]) => ({ date, lb }))
    .sort((a, b) => b.date.localeCompare(a.date));

export function withWeighIn(doc: WeighInsDoc, date: string, lb: number): WeighInsDoc {
  return { ...doc, log: { ...doc.log, [date]: lb } };
}

export function withoutWeighIn(doc: WeighInsDoc, date: string): WeighInsDoc {
  return { ...doc, log: Object.fromEntries(Object.entries(doc.log).filter(([d]) => d !== date)) };
}

/**
 * Pounds a week from a straight line through the last four weeks of weigh-ins, which smooths
 * out daily water swings. null until there are enough to trust.
 */
export function weightTrend(doc: WeighInsDoc, since: string, now: Date): number | null {
  const windowStart = toDateKey(addDays(now, -WINDOW_DAYS));
  const from = since > windowStart ? since : windowStart;
  const points = weighInList(doc)
    .filter((entry) => entry.date >= from)
    .map(({ date, lb }) => ({ day: Date.parse(date) / DAY_MS, lb }));
  const newest = points[0];
  const oldest = points.at(-1);
  if (!newest || !oldest || points.length < MIN_ENTRIES) return null;
  if (newest.day - oldest.day < MIN_SPAN_DAYS) return null;

  const meanDay = points.reduce((sum, p) => sum + p.day, 0) / points.length;
  const meanLb = points.reduce((sum, p) => sum + p.lb, 0) / points.length;
  const covariance = points.reduce((sum, p) => sum + (p.day - meanDay) * (p.lb - meanLb), 0);
  const variance = points.reduce((sum, p) => sum + (p.day - meanDay) ** 2, 0);
  return (covariance / variance) * 7;
}

/**
 * Calories to add or remove so the scale moves at the planned rate. 0 when it's close enough.
 * Steps are small because even a four-week trend is noisy.
 */
export function calorieCorrection(
  trend: number,
  plan: Pick<NutritionPlan, 'weeklyLb'>,
  bodyLb: number,
): number {
  const gap = plan.weeklyLb - trend;
  if (Math.abs(gap) <= bodyLb * 0.002) return 0;
  const step = Math.min(MAX_STEP, Math.max(50, Math.round((Math.abs(gap) * 500) / 50) * 50));
  return Math.sign(gap) * step;
}

/** Saves a correction and starts a fresh trend, so the change gets time to show. */
export function applyCorrection(answers: CoachDoc, kcal: number, now: Date): CoachDoc {
  return { ...answers, adjust: answers.adjust + kcal, since: toDateKey(now) };
}
