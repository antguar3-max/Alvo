import { addDays, fromDateKey, toDateKey } from './dates';
import type { Docs, JournalDoc, Rating, SleepDoc } from './types';

export const RATINGS: Rating[] = [1, 2, 3, 4, 5];

/* Sleep */

const sleepId = (date: string) => `z-${date}`;

/** The night that ended on the morning of `date`. */
export function sleepOn(docs: Docs, date: string): SleepDoc | undefined {
  const doc = docs[sleepId(date)];
  return doc?.k === 'sleep' ? doc : undefined;
}

const DAY_MINUTES = 24 * 60;
/** Longer than this is almost always AM and PM mixed up. */
const MAX_MINUTES = 16 * 60;

const isTime = (text: string) => /^([01]\d|2[0-3]):[0-5]\d$/.test(text);

function minutesOf(time: string): number {
  const [hours = 0, minutes = 0] = time.split(':').map(Number);
  return hours * 60 + minutes;
}

/** Minutes from going to bed to waking up, across midnight if needed. */
export const minutesSlept = ({ bed, wake }: Pick<SleepDoc, 'bed' | 'wake'>) =>
  (minutesOf(wake) - minutesOf(bed) + DAY_MINUTES) % DAY_MINUTES;

export type SleepProblem = 'times' | 'length' | 'rested';

/** What is wrong with a night as typed, or null when it can be saved. */
export function checkSleep(bed: string, wake: string, rested: Rating | null): SleepProblem | null {
  if (!isTime(bed) || !isTime(wake)) return 'times';
  const minutes = minutesSlept({ bed, wake });
  if (minutes === 0 || minutes > MAX_MINUTES) return 'length';
  return rested === null ? 'rested' : null;
}

export const saveSleep = (night: Omit<SleepDoc, 'k'>): Record<string, SleepDoc> => ({
  [sleepId(night.date)]: { k: 'sleep', ...night },
});

export const removeSleep = (date: string): Record<string, null> => ({ [sleepId(date)]: null });

/** The latest night logged before `date`, to start the form from. */
export function lastSleepBefore(docs: Docs, date: string): SleepDoc | undefined {
  return Object.values(docs)
    .filter((doc): doc is SleepDoc => doc.k === 'sleep' && doc.date < date)
    .sort((a, b) => b.date.localeCompare(a.date))[0];
}

/** The seven nights up to `date`, oldest first, and the average of the ones logged. */
export function sleepWeek(docs: Docs, date: string) {
  const nights = Array.from({ length: 7 }, (_, i) => {
    const key = toDateKey(addDays(fromDateKey(date), i - 6));
    const night = sleepOn(docs, key);
    return { date: key, minutes: night ? minutesSlept(night) : null };
  });
  const logged = nights.flatMap((night) => night.minutes ?? []);
  const average = logged.length
    ? Math.round(logged.reduce((sum, minutes) => sum + minutes, 0) / logged.length)
    : null;
  return { nights, average, logged: logged.length };
}

/** Minutes as "7 h 45 m". */
export const formatMinutes = (minutes: number) =>
  `${Math.floor(minutes / 60)} h${minutes % 60 ? ` ${minutes % 60} m` : ''}`;

/** "23:15" as "11:15 PM". */
export function formatTime(time: string): string {
  const minutes = minutesOf(time);
  const hours = Math.floor(minutes / 60);
  return `${hours % 12 || 12}:${String(minutes % 60).padStart(2, '0')} ${hours < 12 ? 'AM' : 'PM'}`;
}

/* Journal */

const journalId = (date: string) => `j-${date}`;

export function journalOn(docs: Docs, date: string): JournalDoc {
  const doc = docs[journalId(date)];
  return doc?.k === 'journal' ? doc : { k: 'journal', date, mood: null, text: '' };
}

/** Saves an entry. One with no mood and no words is deleted. */
export const saveJournal = (entry: JournalDoc): Record<string, JournalDoc | null> => ({
  [journalId(entry.date)]: entry.mood === null && !entry.text.trim() ? null : entry,
});

/** Every entry except the one for `date`, newest first. */
export const otherEntries = (docs: Docs, date: string): JournalDoc[] =>
  Object.values(docs)
    .filter((doc): doc is JournalDoc => doc.k === 'journal' && doc.date !== date)
    .sort((a, b) => b.date.localeCompare(a.date));
