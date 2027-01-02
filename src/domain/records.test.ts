import { describe, expect, it } from 'vitest';
import { session } from '@/test/builders';
import { exerciseRecords, newRecords, strengthTrend } from './records';
import type { Docs, ExerciseKind, LoggedSet } from './types';

/** One workout a day from January 4th, each with these sets. */
function log(name: string, kind: ExerciseKind, ...workouts: [number | null, number][][]): Docs {
  return Object.fromEntries(
    workouts.map((sets, i) => {
      const logged: LoggedSet[] = sets.map(([w, r]) => ({ w, r }));
      return [`s-${i}`, session(`2027-01-0${4 + i}`, 0, logged, name, kind)];
    }),
  );
}
const only = (docs: Docs) => exerciseRecords(docs)[0]!;

describe('records', () => {
  it('ranks by weight, then reps, and keeps the first date it was done', () => {
    const docs = log(
      'Press',
      'w',
      [[100, 8]],
      [
        [100, 10],
        [95, 12],
      ],
      [[100, 10]],
    );
    expect(only(docs)).toMatchObject({ best: { w: 100, r: 10 }, date: '2027-01-05', beaten: true });
    expect(only(docs).days).toHaveLength(3);
  });

  it('treats less help as better on assisted machines', () => {
    const docs = log('Assisted Dips', 'w', [[60, 10]], [[40, 8]], [[70, 12]]);
    expect(only(docs).best).toEqual({ w: 40, r: 8 });
  });

  it('ranks holds by time, and cardio by distance then speed', () => {
    expect(only(log('Plank', 't', [[null, 60]], [[null, 75]])).best.r).toBe(75);
    expect(only(log('Run', 'c', [[3, 30]], [[3, 27]], [[2, 15]])).best).toEqual({ w: 3, r: 27 });
  });

  it('ignores workouts still in progress', () => {
    const docs = log('Press', 'w', [[100, 8]]);
    const running = { ...session('2027-01-05', 0, [{ w: 200, r: 8 }], 'Press'), end: null };
    expect(only({ ...docs, 's-9': running }).best.w).toBe(100);
  });

  it('announces a beaten record, but not a first try or a tie', () => {
    const one = log('Press', 'w', [[100, 8]]);
    expect(newRecords({}, one)).toEqual([]);
    expect(newRecords(one, log('Press', 'w', [[100, 8]], [[100, 8]]))).toEqual([]);
    expect(newRecords(one, log('Press', 'w', [[100, 8]], [[100, 9]]))).toEqual(['Press']);
  });
});

describe('graphs', () => {
  it('shows more reps and more weight on one line', () => {
    const trend = strengthTrend(
      only(
        log(
          'Press',
          'w',
          [[100, 9]],
          [
            [100, 12],
            [105, 1],
          ],
        ),
      ),
    );
    expect(trend.title).toBe('Estimated one-rep max');
    expect(trend.points.map((p) => p.value)).toEqual([130, 140]);
    expect(trend.points[1]?.set).toEqual({ w: 100, r: 12 });
  });

  it('uses the number that matters for other kinds', () => {
    expect(strengthTrend(only(log('Pull-Up', 'b', [[null, 8]], [[null, 10]])))).toMatchObject({
      unit: 'reps',
      points: [{ value: 8 }, { value: 10 }],
    });
    expect(strengthTrend(only(log('Dips', 'b', [[null, 12]], [[25, 8]]))).title).toBe(
      'Added weight',
    );
    expect(strengthTrend(only(log('Assisted Dips', 'w', [[60, 10]]))).note).toContain('Lower');
    expect(strengthTrend(only(log('Bike', 'c', [[null, 20]]))).unit).toBe('min');
  });
});
