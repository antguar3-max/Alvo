import { parseNumber } from './format';
import type { Docs, FoodDayDoc, FoodEntry, Meal } from './types';

export const MEAL_NAMES: Record<Meal, string> = {
  breakfast: 'Breakfast',
  lunch: 'Lunch',
  dinner: 'Dinner',
  snacks: 'Snacks',
};

export type Nutrients = Pick<FoodEntry, 'kcal' | 'protein' | 'carbs' | 'fat'>;
export type Macro = 'protein' | 'carbs' | 'fat';

const foodDayId = (date: string) => `f-${date}`;

/** Everything eaten on a date, in the order it was added. */
export function foodsOn(docs: Docs, date: string): FoodEntry[] {
  const doc = docs[foodDayId(date)];
  return doc?.k === 'food' ? doc.foods : [];
}

export const foodsInMeal = (foods: FoodEntry[], meal: Meal) => foods.filter((f) => f.meal === meal);

export function totalNutrients(foods: Nutrients[]): Nutrients {
  const sum = (key: keyof Nutrients) => foods.reduce((total, food) => total + food[key], 0);
  return { kcal: sum('kcal'), protein: sum('protein'), carbs: sum('carbs'), fat: sum('fat') };
}

/** Protein and carbs have 4 calories a gram, fat has 9. */
export const caloriesFromMacros = ({ protein, carbs, fat }: Record<Macro, number>) =>
  Math.round(protein * 4 + carbs * 4 + fat * 9);

/* Changing: each returns what to save, and leaves the original alone. */

const change = (date: string, foods: FoodEntry[]): Record<string, FoodDayDoc | null> => ({
  [foodDayId(date)]: foods.length ? { k: 'food', date, foods } : null,
});

/** Adds a food, or replaces the one with the same id. */
export function saveFood(docs: Docs, date: string, food: FoodEntry) {
  const foods = foodsOn(docs, date);
  return change(
    date,
    foods.some((f) => f.id === food.id)
      ? foods.map((f) => (f.id === food.id ? food : f))
      : [...foods, food],
  );
}

export const removeFood = (docs: Docs, date: string, id: string) =>
  change(
    date,
    foodsOn(docs, date).filter((f) => f.id !== id),
  );

/** The form as typed. */
export type FoodDraft = Record<'name' | 'kcal' | Macro, string>;

export type DraftResult =
  | { ok: true; food: Nutrients & { name: string } }
  /** The first box that still needs a value. */
  | { ok: false; missing: 'name' | Macro };

export const MACROS: Macro[] = ['protein', 'carbs', 'fat'];

/** Calories worked out from the macros typed so far, or null until all three are in. */
export function draftCalories(draft: FoodDraft): number | null {
  const [protein, carbs, fat] = MACROS.map((key) => parseNumber(draft[key]));
  if (protein == null || carbs == null || fat == null) return null;
  return caloriesFromMacros({ protein, carbs, fat });
}

/** Reads the form. Blank calories are worked out from the macros. */
export function readDraft(draft: FoodDraft): DraftResult {
  const name = draft.name.trim();
  if (!name) return { ok: false, missing: 'name' };
  const missing = MACROS.find((key) => parseNumber(draft[key]) === null);
  if (missing) return { ok: false, missing };
  const macros = {
    protein: parseNumber(draft.protein) ?? 0,
    carbs: parseNumber(draft.carbs) ?? 0,
    fat: parseNumber(draft.fat) ?? 0,
  };
  return {
    ok: true,
    food: { name, kcal: parseNumber(draft.kcal) ?? caloriesFromMacros(macros), ...macros },
  };
}
