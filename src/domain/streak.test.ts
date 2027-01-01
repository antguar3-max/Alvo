import { describe, expect, it } from 'vitest';
import { plan, session } from '@/test/builders';
import { restLogChange } from './restDays';
import { computeStreak, trainedDaysPerWeek } from './streak';
import type { Docs } from './types';

/** January 2027: the 3rd is a Sunday, the 4th a Monday. */
const jan = (day: number) => new Date(2027, 0, day, 9);

describe('computeStreak', () => {
  it('is zero before the first workout', () => {
    expect(computeStreak({ 'plan-0': plan(0) }, jan(8))).toMatchObject({ current: 0, best: 0 });
  });

  it('passes over rest days', () => {
    const docs = { 's-1': session('2027-01-04', 0), 's-2': session('2027-01-07', 3) };
    expect(computeStreak(docs, jan(9))).toMatchObject({ current: 2, best: 2 });
  });

  it('breaks on a missed planned day but remembers the best', () => {
    const docs = {
      'plan-1': plan(1),
      's-1': session('2027-01-03', 6),
      's-2': session('2027-01-04', 0),
      's-3': session('2027-01-06', 2),
    };
    const streak = computeStreak(docs, jan(6));
    expect(streak).toMatchObject({ current: 1, best: 2 });
    expect([...streak.missed]).toEqual(['2027-01-05']);
  });

  it("doesn't count today as missed yet", () => {
    const docs = { 'plan-1': plan(1), 's-1': session('2027-01-04', 0) };
    expect(computeStreak(docs, jan(5)).current).toBe(1);
  });

  it('forgives a missed day made up by Saturday, but not the week after', () => {
    const base = { 'plan-0': plan(0), 's-1': session('2027-01-03', 6) };
    expect(computeStreak({ ...base, 's-2': session('2027-01-09', 0) }, jan(9)).current).toBe(2);
    expect(computeStreak({ ...base, 's-2': session('2027-01-10', 0) }, jan(10)).current).toBe(1);
  });

  it('adds a logged rest day, and is unharmed by one that was not logged', () => {
    const docs: Docs = {
      'plan-1': plan(1, { ex: [], rest: true }),
      's-1': session('2027-01-04', 0),
      's-2': session('2027-01-06', 2),
    };
    expect(computeStreak(docs, jan(6)).current).toBe(2);
    const logged = { ...docs, ...restLogChange(jan(5), true) } as Docs;
    expect(computeStreak(logged, jan(6))).toMatchObject({ current: 3, best: 3 });
  });

  it('counts a day once when it has both a workout and a logged rest', () => {
    const docs = { 's-1': session('2027-01-04', 0), ...restLogChange(jan(4), true) } as Docs;
    expect(computeStreak(docs, jan(4)).current).toBe(1);
  });

  it('ignores days before the plan existed', () => {
    const docs = { 'plan-1': plan(1, { since: '2027-01-06' }), 's-1': session('2027-01-04', 0) };
    expect(computeStreak(docs, jan(7)).current).toBe(1);
  });
});

it('counts days, not workouts, per week', () => {
  const docs = {
    's-1': session('2027-01-04', 0),
    's-2': session('2027-01-04', 0),
    's-3': session('2027-01-02', 5),
  };
  const weeks = trainedDaysPerWeek(docs, jan(6));
  expect(weeks).toHaveLength(8);
  expect(weeks.slice(-2)).toEqual([
    { label: '12/27', count: 1 },
    { label: '1/3', count: 1 },
  ]);
});
