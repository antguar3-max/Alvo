import { DAY_NAMES } from '@/domain/dates';
import type { DayIndex } from '@/domain/types';

const daySlug = (day: DayIndex) => DAY_NAMES[day].toLowerCase();

export function parseDay(slug: string | null | undefined): DayIndex | undefined {
  const index = DAY_NAMES.findIndex((name) => name.toLowerCase() === slug);
  return index < 0 ? undefined : (index as DayIndex);
}

/** Every address in the app. Build links from here, not from strings. */
export const paths = {
  home: '/',
  week: (openDay?: DayIndex) => (openDay === undefined ? '/week' : `/week?day=${daySlug(openDay)}`),
  editDay: (day: DayIndex) => `/week/${daySlug(day)}/edit`,
  exercises: (day: DayIndex) => `/week/${daySlug(day)}/exercises`,
  newExercise: (day: DayIndex) => `/week/${daySlug(day)}/exercises/new`,
  /** `step` is the exercise's position, starting at 0. The address shows it starting at 1. */
  workout: (id: string, step = 0) => `/workout/${id}/${step + 1}`,
  history: '/history',
  session: (id: string) => `/history/${id}`,
  streak: '/streak',
  profile: '/profile',
  signIn: '/sign-in',
  coach: '/coach',
  coachQuestions: '/coach/questions',
  fuel: '/fuel',
  scanFood: '/fuel/scan',
  soon: (slot: number) => `/soon/${slot}`,
};
