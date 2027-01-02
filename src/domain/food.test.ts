import { describe, expect, it } from 'vitest';
import { isDoc } from './backup';
import {
  draftCalories,
  foodsInMeal,
  foodsOn,
  readDraft,
  removeFood,
  saveFood,
  totalNutrients,
} from './food';
import type { Docs, FoodEntry } from './types';

const DATE = '2027-01-04';
const food = (id: string, change: Partial<FoodEntry> = {}): FoodEntry => ({
  id,
  meal: 'breakfast',
  name: id,
  kcal: 100,
  protein: 10,
  carbs: 10,
  fat: 2.5,
  ...change,
});

describe('a day of food', () => {
  const docs = {
    ...saveFood(
      { ...(saveFood({}, DATE, food('eggs')) as Docs) },
      DATE,
      food('rice', { meal: 'lunch' }),
    ),
  } as Docs;

  it('adds foods and totals them by day and by meal', () => {
    const foods = foodsOn(docs, DATE);
    expect(totalNutrients(foods)).toEqual({ kcal: 200, protein: 20, carbs: 20, fat: 5 });
    expect(foodsInMeal(foods, 'lunch').map((f) => f.name)).toEqual(['rice']);
    expect(foodsOn(docs, '2027-01-05')).toEqual([]);
  });

  it('changes a food in place, and deletes the day with its last food', () => {
    const edited = saveFood(docs, DATE, food('eggs', { kcal: 300 })) as Docs;
    expect(foodsOn(edited, DATE).map((f) => f.kcal)).toEqual([300, 100]);
    const one = removeFood(docs, DATE, 'eggs') as Docs;
    expect(removeFood(one, DATE, 'rice')).toEqual({ [`f-${DATE}`]: null });
  });

  it('can be backed up and synced, unless part of it is broken', () => {
    const id = `f-${DATE}`;
    expect(isDoc(id, docs[id])).toBe(true);
    expect(isDoc('f-2027-01-05', docs[id])).toBe(false);
    expect(isDoc(id, { k: 'food', date: DATE, foods: [{ ...food('a'), meal: 'brunch' }] })).toBe(
      false,
    );
    expect(isDoc(id, { k: 'food', date: DATE, foods: [{ ...food('a'), fat: null }] })).toBe(false);
  });
});

describe('the form', () => {
  const draft = { name: ' Oats ', kcal: '', protein: '5', carbs: '27,5', fat: '3' };

  it('works out blank calories from the macros, and keeps typed ones', () => {
    expect(draftCalories(draft)).toBe(157);
    expect(readDraft(draft)).toEqual({
      ok: true,
      food: { name: 'Oats', kcal: 157, protein: 5, carbs: 27.5, fat: 3 },
    });
    expect(readDraft({ ...draft, kcal: '150' })).toMatchObject({ food: { kcal: 150 } });
    expect(readDraft({ ...draft, kcal: '0' })).toMatchObject({ food: { kcal: 0 } });
  });

  it('asks for the first missing box, and takes zero as an answer', () => {
    expect(readDraft({ ...draft, name: ' ' })).toEqual({ ok: false, missing: 'name' });
    expect(readDraft({ ...draft, carbs: '' })).toEqual({ ok: false, missing: 'carbs' });
    expect(draftCalories({ ...draft, carbs: '' })).toBeNull();
    expect(readDraft({ ...draft, fat: '0' })).toMatchObject({ ok: true });
  });
});
