import { DAY_NAMES } from '@/domain/dates';
import { MEALS, type DayIndex, type Meal } from '@/domain/types';

const daySlug = (day: DayIndex) => DAY_NAMES[day].toLowerCase();

export function parseDay(slug: string | null | undefined): DayIndex | undefined {
  const index = DAY_NAMES.findIndex((name) => name.toLowerCase() === slug);
  return index < 0 ? undefined : (index as DayIndex);
}

export const parseMeal = (slug: string | null | undefined): Meal | undefined =>
  MEALS.find((meal) => meal === slug);

export type MindTab = 'sleep' | 'journal';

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
  muscles: '/muscles',
  level: '/level',
  profile: '/profile',
  records: '/records',
  record: (exerciseId: string) => `/records/${encodeURIComponent(exerciseId)}`,
  signIn: '/sign-in',
  coach: '/coach',
  coachQuestions: '/coach/questions',
  fuel: (date?: string, meal?: Meal) => (date && meal ? `/fuel?day=${date}&meal=${meal}` : '/fuel'),
  /** Without an id, adds a new food. */
  food: (date: string, meal: Meal, id?: string) =>
    `/fuel/${date}/${meal}${id ? `/${encodeURIComponent(id)}` : ''}`,
  mind: (tab?: MindTab, date?: string) =>
    tab ? `/mind?tab=${tab}${date ? `&day=${date}` : ''}` : '/mind',
};
