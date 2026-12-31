import { parseNumber } from '../format';
import type { CoachDoc, ProfileDoc, Docs } from '../types';

const KG_PER_LB = 0.45359237;
const CM_PER_INCH = 2.54;

export const WEIGHT_RANGE = { min: 70, max: 700 };
export const AGE_RANGE = { min: 13, max: 100 };

export interface Body {
  lb: number;
  kg: number;
  cm: number;
  bmi: number;
  /** null when no goal weight is set. */
  goalLb: number | null;
}

const within = (n: number | null, { min, max }: { min: number; max: number }) =>
  n !== null && n >= min && n <= max ? n : null;

export const parseWeight = (text: string) => within(parseNumber(text), WEIGHT_RANGE);
export const parseAge = (text: string) => within(parseNumber(text), AGE_RANGE);

export const parseHeightInches = (ft: string, inch: string) =>
  within((parseNumber(ft) ?? 0) * 12 + (parseNumber(inch) ?? 0), { min: 48, max: 96 });

/** Body measurements from the profile, or null if weight or height is missing or unlikely. */
export function getBody(profile: ProfileDoc): Body | null {
  const lb = parseWeight(profile.weight);
  const inches = parseHeightInches(profile.ft, profile.inch);
  if (lb === null || inches === null) return null;
  const cm = inches * CM_PER_INCH;
  const kg = lb * KG_PER_LB;
  return { lb, kg, cm, bmi: kg / (cm / 100) ** 2, goalLb: parseWeight(profile.target) };
}

/** Body weight in pounds at a given BMI. */
export const weightAtBmi = (bmi: number, cm: number) => (bmi * (cm / 100) ** 2) / KG_PER_LB;

export function getAnswers(docs: Docs): CoachDoc | undefined {
  return docs.coach?.k === 'coach' ? docs.coach : undefined;
}
