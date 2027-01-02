import { CATEGORIES, MEALS, type Docs } from './types';

type Fields = Record<string, unknown>;

const isObject = (value: unknown): value is Fields =>
  typeof value === 'object' && value !== null && !Array.isArray(value);
const isText = (value: unknown) => typeof value === 'string';
const isDay = (value: unknown) =>
  Number.isInteger(value) && Number(value) >= 0 && Number(value) < 7;
const isKind = (value: unknown) => ['w', 'b', 't', 'c'].includes(value as string);
const isNumberOrNull = (value: unknown) => value === null || Number.isFinite(value);

const isDateKey = (value: unknown) => isText(value) && /^\d{4}-\d{2}-\d{2}$/.test(String(value));
const isTime = (value: unknown) => isText(value) && /^([01]\d|2[0-3]):[0-5]\d$/.test(String(value));
const isRating = (value: unknown) => [1, 2, 3, 4, 5].includes(value as number);
const isSubsetOf = (value: unknown, allowed: readonly unknown[]) =>
  Array.isArray(value) && value.every((item) => allowed.includes(item));

const isListOf = (value: unknown, check: (item: Fields) => boolean) =>
  Array.isArray(value) && value.every((item) => isObject(item) && check(item));

const isExercise = (e: Fields) =>
  isText(e.id) && isText(e.n) && isKind(e.k) && isText(e.reps) && isText(e.weight);

/** Whether this is a complete document of a kind the app knows. */
export function isDoc(id: string, doc: unknown): boolean {
  if (!isObject(doc)) return false;
  switch (doc.k) {
    case 'plan':
      return (
        id === `plan-${doc.day}` &&
        isDay(doc.day) &&
        isText(doc.name) &&
        (doc.rest === undefined || typeof doc.rest === 'boolean') &&
        isListOf(doc.ex, isExercise)
      );
    case 'rest':
      return isDateKey(doc.date) && id === `r-${doc.date}`;
    case 'session':
      return (
        id.startsWith('s-') &&
        isDay(doc.day) &&
        isText(doc.name) &&
        isDateKey(doc.date) &&
        Number.isFinite(doc.start) &&
        isNumberOrNull(doc.end) &&
        isListOf(
          doc.ex,
          (e) =>
            isExercise(e) &&
            isListOf(e.sets, (set) => isNumberOrNull(set.w) && isNumberOrNull(set.r)),
        )
      );
    case 'x':
      return (
        id.startsWith('x-') &&
        isText(doc.n) &&
        isKind(doc.kind) &&
        (CATEGORIES as readonly unknown[]).includes(doc.c)
      );
    case 'profile':
      return (
        id === 'profile' &&
        Object.entries(doc).every(([key, value]) =>
          key === 'goals' ? Array.isArray(value) && value.every(isText) : isText(value),
        )
      );
    case 'settings':
      return (
        id === 'settings' &&
        (doc.water === undefined || Number.isFinite(doc.water)) &&
        (doc.rest === undefined ||
          (isObject(doc.rest) && Object.values(doc.rest).every(Number.isFinite)))
      );
    case 'coach':
      return (
        id === 'coach' &&
        ['lose', 'build', 'recomp', 'strength', 'health'].includes(doc.goal as string) &&
        ['m', 'f'].includes(doc.sex as string) &&
        ['new', 'some', 'advanced'].includes(doc.experience as string) &&
        ['sitting', 'mixed', 'standing', 'labor'].includes(doc.activity as string) &&
        [doc.age, doc.days, doc.cardio, doc.sleep, doc.proteinMeals, doc.adjust].every(
          Number.isFinite,
        ) &&
        isSubsetOf(doc.focus, CATEGORIES) &&
        isSubsetOf(doc.sore, ['shoulders', 'elbows', 'back', 'knees']) &&
        typeof doc.creatine === 'boolean' &&
        typeof doc.caution === 'boolean' &&
        isDateKey(doc.since)
      );
    case 'weigh':
      return (
        id === 'weigh-ins' &&
        isObject(doc.log) &&
        Object.entries(doc.log).every(([date, lb]) => isDateKey(date) && Number.isFinite(lb))
      );
    case 'food':
      return (
        isDateKey(doc.date) &&
        id === `f-${doc.date}` &&
        isListOf(
          doc.foods,
          (f) =>
            isText(f.id) &&
            isText(f.name) &&
            (MEALS as readonly unknown[]).includes(f.meal) &&
            [f.kcal, f.protein, f.carbs, f.fat].every(Number.isFinite),
        )
      );
    case 'water':
      return (
        isDateKey(doc.date) &&
        id === `w-${doc.date}` &&
        Array.isArray(doc.oz) &&
        doc.oz.every(Number.isFinite)
      );
    case 'sleep':
      return (
        isDateKey(doc.date) &&
        id === `z-${doc.date}` &&
        isTime(doc.bed) &&
        isTime(doc.wake) &&
        isRating(doc.rested)
      );
    case 'journal':
      return (
        isDateKey(doc.date) &&
        id === `j-${doc.date}` &&
        (doc.mood === null || isRating(doc.mood)) &&
        isText(doc.text)
      );
    default:
      return false;
  }
}

/** Reads a backup file. Throws a message fit to show the user if any of it is not valid. */
export function parseBackup(text: string): Docs {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error("That file isn't a backup from this app.");
  }
  if (!isObject(data) || !Object.keys(data).length) {
    throw new Error("That file isn't a backup from this app.");
  }
  const bad = Object.keys(data).find((id) => !isDoc(id, data[id]));
  if (bad !== undefined) {
    throw new Error(`Part of that backup can't be read ("${bad.slice(0, 40)}").`);
  }
  return data as Docs;
}

export const serializeBackup = (docs: Docs) => JSON.stringify(docs, null, 2);
