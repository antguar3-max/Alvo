import type { CoachDoc } from '@/domain/types';

export interface Option<T> {
  value: T;
  label: string;
}

export const GOAL_OPTIONS: Option<CoachDoc['goal']>[] = [
  { value: 'build', label: 'Build muscle' },
  { value: 'lose', label: 'Lose fat' },
  { value: 'recomp', label: 'Both, slowly' },
  { value: 'strength', label: 'Get stronger' },
  { value: 'health', label: 'Stay healthy' },
];

export const SEX_OPTIONS: Option<CoachDoc['sex']>[] = [
  { value: 'm', label: 'Male' },
  { value: 'f', label: 'Female' },
];

export const EXPERIENCE_OPTIONS: Option<CoachDoc['experience']>[] = [
  { value: 'new', label: 'Under 6 months' },
  { value: 'some', label: '6 months to 3 years' },
  { value: 'advanced', label: 'Over 3 years' },
];

export const DAY_OPTIONS: Option<number>[] = [1, 2, 3, 4, 5, 6].map((n) => ({
  value: n,
  label: String(n),
}));

export const SORE_OPTIONS: Option<CoachDoc['sore'][number]>[] = [
  { value: 'shoulders', label: 'Shoulders' },
  { value: 'elbows', label: 'Elbows' },
  { value: 'back', label: 'Lower back' },
  { value: 'knees', label: 'Knees' },
];

export const ACTIVITY_OPTIONS: Option<CoachDoc['activity']>[] = [
  { value: 'sitting', label: 'Mostly sitting' },
  { value: 'mixed', label: 'Some of both' },
  { value: 'standing', label: 'Mostly on my feet' },
  { value: 'labor', label: 'Heavy physical work' },
];

export const CARDIO_OPTIONS: Option<number>[] = [
  { value: 0, label: 'None' },
  { value: 45, label: 'Under 75 min' },
  { value: 110, label: '75 to 149 min' },
  { value: 150, label: '150 min or more' },
];

export const SLEEP_OPTIONS: Option<number>[] = [
  { value: 5.5, label: 'Under 6 hours' },
  { value: 6.5, label: '6 to 7 hours' },
  { value: 8, label: '7 hours or more' },
];

export const PROTEIN_OPTIONS: Option<number>[] = [
  { value: 1, label: '0 or 1' },
  { value: 2, label: '2' },
  { value: 3, label: '3' },
  { value: 4, label: '4 or more' },
];

export const YES_NO: Option<boolean>[] = [
  { value: false, label: 'No' },
  { value: true, label: 'Yes' },
];
