import { describe, expect, it } from 'vitest';
import { planned, session } from '@/test/builders';
import { exerciseLibrary } from './exercises';
import { saveFood } from './food';
import { saveSleep } from './mind';
import { workoutFocus } from './muscles';
import { QUOTES, quoteOfTheDay } from './quotes';
import { dailyRings } from './rings';
import type { Category } from './types';
import { addDrink, withWaterGoal } from './water';

const DATE = '2027-01-04';

describe('rings', () => {
  it('fills toward each goal and stops at full', () => {
    const settings = withWaterGoal({}, '80');
    const docs = {
      settings,
      ...addDrink({}, DATE, 48),
      ...saveSleep({ date: DATE, bed: '22:00', wake: '07:00', rested: 2 }),
    };
    const [, , water, sleep] = dailyRings(docs as never, DATE);
    expect(water).toEqual({ id: 'water', value: 48, goal: 80, progress: 0.6 });
    expect(sleep).toEqual({ id: 'sleep', value: 9, goal: 7, progress: 1 });
  });

  it('has no food goals without the Coach, and no sleep value until a night is logged', () => {
    const food = { id: 'a', meal: 'lunch', name: 'Rice', kcal: 200, protein: 4, carbs: 45, fat: 0 };
    const rings = dailyRings(saveFood({}, DATE, food as never) as never, DATE);
    expect(rings.map((r) => r.value)).toEqual([200, 4, 0, null]);
    expect(rings.map((r) => r.goal)).toEqual([null, null, null, 7]);
    expect(rings.every((r) => r.progress === 0)).toBe(true);
  });
});

describe('workout focus', () => {
  const pick = (...categories: Category[]) =>
    categories.map((c) => planned(exerciseLibrary({}).find((e) => e.category === c)?.id ?? ''));

  it.each([
    [['Chest', 'Chest', 'Shoulders', 'Triceps'], 'front', 'upper'],
    [['Back', 'Back', 'Biceps'], 'back', 'upper'],
    [['Quads', 'Quads', 'Hamstrings', 'Calves'], 'front', 'lower'],
    [['Hamstrings', 'Glutes', 'Quads'], 'back', 'lower'],
  ] as [Category[], string, string][])('shows %s from the %s, %s', (categories, side, crop) => {
    const focus = workoutFocus({}, pick(...categories));
    expect(focus).toEqual({ muscles: [...new Set(categories)], side, crop });
  });

  it('copes with exercises it does not know', () => {
    expect(
      workoutFocus(
        {},
        session(DATE, 0).ex.map(() => ({ id: 'gone' })),
      ).muscles,
    ).toEqual([]);
  });
});

it('keeps one quote all day and changes it the next', () => {
  const quote = quoteOfTheDay(new Date(2027, 0, 4, 0, 5));
  expect(QUOTES).toContain(quote);
  expect(quoteOfTheDay(new Date(2027, 0, 4, 23, 55))).toBe(quote);
  expect(quoteOfTheDay(new Date(2027, 0, 5, 0, 5))).not.toBe(quote);
});
