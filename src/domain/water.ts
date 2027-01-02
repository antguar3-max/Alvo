import { parseNumber } from './format';
import type { Docs, SettingsDoc, WaterDoc } from './types';

/** Ounces on the quick buttons: a glass, a bottle and a big bottle. */
export const POURS = [8, 16, 24];

const MAX_GOAL = 200;

const waterId = (date: string) => `w-${date}`;

/** Each drink logged on a date, in ounces. */
function drinksOn(docs: Docs, date: string): number[] {
  const doc = docs[waterId(date)];
  return doc?.k === 'water' ? doc.oz : [];
}

export const waterOn = (docs: Docs, date: string) =>
  drinksOn(docs, date).reduce((total, oz) => total + oz, 0);

/* Changing: each returns what to save, and leaves the original alone. */

const change = (date: string, oz: number[]): Record<string, WaterDoc | null> => ({
  [waterId(date)]: oz.length ? { k: 'water', date, oz } : null,
});

export const addDrink = (docs: Docs, date: string, oz: number) =>
  change(date, [...drinksOn(docs, date), oz]);

export const undoDrink = (docs: Docs, date: string) =>
  change(date, drinksOn(docs, date).slice(0, -1));

/** Ounces a day, or null until one is set. The app never suggests a number. */
export const waterGoal = (docs: Docs): number | null =>
  (docs.settings?.k === 'settings' && docs.settings.water) || null;

/** Reads a typed goal. Blank or zero means no goal. */
export function withWaterGoal(docs: Docs, text: string): SettingsDoc {
  const settings: SettingsDoc =
    docs.settings?.k === 'settings' ? { ...docs.settings } : { k: 'settings' };
  const goal = Math.min(MAX_GOAL, Math.round(parseNumber(text) ?? 0));
  if (goal) settings.water = goal;
  else delete settings.water;
  return settings;
}
