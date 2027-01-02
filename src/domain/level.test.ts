import { describe, expect, it } from 'vitest';
import { session } from '@/test/builders';
import { saveFood } from './food';
import { getProgress, levelFromXp, rewardBetween } from './level';
import { restLogChange } from './restDays';
import type { Docs, Meal } from './types';

const NOW = new Date(2027, 0, 9, 9);

function eat(docs: Docs, date: string, ...meals: Meal[]): Docs {
  return meals.reduce((saved, meal, i) => {
    const food = { id: `${i}`, meal, name: 'x', kcal: 0, protein: 0, carbs: 0, fat: 0 };
    return { ...saved, ...saveFood(saved, date, food) } as Docs;
  }, docs);
}

const unlocked = (docs: Docs) =>
  getProgress(docs, NOW).achievements.flatMap((a) => (a.unlocked ? [a.id] : []));

it('makes each level take a little longer', () => {
  expect(levelFromXp(0)).toEqual({ level: 1, into: 0, size: 200 });
  expect(levelFromXp(199).level).toBe(1);
  expect(levelFromXp(200)).toEqual({ level: 2, into: 0, size: 250 });
  expect(levelFromXp(460)).toEqual({ level: 3, into: 10, size: 300 });
});

describe('XP', () => {
  it('starts at zero', () => {
    expect(getProgress({}, NOW)).toMatchObject({ xp: 0, level: 1 });
    expect(unlocked({})).toEqual([]);
  });

  it('counts one workout a day, and only finished ones with sets', () => {
    const docs: Docs = {
      's-1': session('2027-01-04', 0),
      's-2': session('2027-01-04', 0),
      's-3': { ...session('2027-01-05', 1), end: null },
      's-4': { ...session('2027-01-06', 2), ex: [] },
    };
    expect(getProgress(docs, NOW).xp).toBe(100);
  });

  it('counts each meal once a day, however many foods or calories', () => {
    const docs = eat({}, '2027-01-04', 'lunch', 'lunch', 'lunch', 'dinner');
    expect(getProgress(docs, NOW).xp).toBe(40);
  });
});

describe('achievements', () => {
  it('tracks how far along each one is', () => {
    const docs = eat({ 's-1': session('2027-01-04', 0) }, '2027-01-04', 'breakfast', 'lunch');
    expect(unlocked(docs)).toEqual(['workout-1', 'food-1']);
    const ten = getProgress(docs, NOW).achievements.find((a) => a.id === 'workout-10');
    expect(ten).toMatchObject({ done: 1, goal: 10, unlocked: false });
    expect(unlocked(eat(docs, '2027-01-05', 'dinner'))).not.toContain('food-full');
    expect(unlocked(eat(docs, '2027-01-05', 'breakfast', 'lunch', 'dinner'))).toContain(
      'food-full',
    );
  });

  it('counts logged rest days toward streaks', () => {
    const docs = {
      's-1': session('2027-01-04', 0),
      's-2': session('2027-01-05', 1),
      ...restLogChange(new Date(2027, 0, 6), true),
    } as Docs;
    expect(unlocked(docs)).toContain('streak-3');
  });
});

it('reports what a change earned, and nothing for a second food in a meal', () => {
  const start = getProgress({ 's-1': session('2027-01-04', 0) }, NOW);
  const docs = { 's-1': session('2027-01-04', 0), 's-2': session('2027-01-05', 1) };
  const after = getProgress(docs, NOW);
  expect(rewardBetween(start, after)).toEqual({ xp: 100, level: 2, unlocked: [] });
  expect(rewardBetween(getProgress({}, NOW), start)).toEqual({
    xp: 100,
    level: null,
    unlocked: ['Day one'],
  });
  const one = getProgress(eat({}, '2027-01-04', 'lunch'), NOW);
  const two = getProgress(eat({}, '2027-01-04', 'lunch', 'lunch'), NOW);
  expect(rewardBetween(one, two)).toBeNull();
  expect(rewardBetween(after, start)).toBeNull();
});
