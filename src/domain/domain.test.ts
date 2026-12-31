import { describe, expect, it } from 'vitest';
import { plan, planned, session } from '@/test/builders';
import { parseBackup, serializeBackup } from './backup';
import { dateInWeek, toDateKey } from './dates';
import { exerciseLibrary, searchExercises } from './exercises';
import { formatSet, formatTarget, parseNumber } from './format';
import { setsThisWeek, workLevel } from './muscles';
import { moveExerciseUp, parseSetCount, toSavedPlan } from './plan';
import { initials } from './profile';
import { restSeconds, withRestSeconds } from './rest';
import { finishSession, lastPerformance, startSession, toggleSet } from './sessions';
import { tipFor } from './tips';

// Wednesday, in the week of Sunday January 3rd
const NOW = new Date(2027, 0, 6, 9);

describe('dates', () => {
  it('puts Sunday first in the week even though its index is 6', () => {
    expect(toDateKey(dateInWeek(6, NOW))).toBe('2027-01-03');
    expect(toDateKey(dateInWeek(0, NOW))).toBe('2027-01-04');
    expect(toDateKey(dateInWeek(5, NOW))).toBe('2027-01-09');
  });
});

describe('format', () => {
  it('reads decimal commas and rejects negatives and text', () => {
    expect(parseNumber('72,5')).toBe(72.5);
    expect(parseNumber('-3')).toBeNull();
    expect(parseNumber('abc')).toBeNull();
  });

  it('describes targets and sets for each kind', () => {
    expect(formatTarget('w', planned('a'))).toBe('2 × 8-12');
    expect(formatTarget('t', planned('a', { reps: '45' }))).toBe('2 × 45 sec');
    expect(formatTarget('c', planned('a', { sets: 1, reps: '20', weight: '2' }))).toBe(
      '20 min, 2 mi',
    );
    expect(formatTarget('c', planned('a', { sets: 1, reps: '' }))).toBe('No target');
    expect(formatSet('w', { w: 135, r: 8 })).toBe('135 × 8');
    expect(formatSet('b', { w: null, r: 12 })).toBe('12 reps');
    expect(formatSet('b', { w: 25, r: 6 })).toBe('+25 × 6');
    expect(formatSet('t', { w: null, r: 60 })).toBe('60 s');
  });
});

describe('exercise library', () => {
  it('has unique ids, and a tip for every exercise', () => {
    const library = exerciseLibrary({});
    expect(new Set(library.map((e) => e.id)).size).toBe(library.length);
    for (const e of library) expect(tipFor({ n: e.name, k: e.kind }).setUp).toBeTruthy();
  });

  it('matches every search word across name, equipment and category', () => {
    const names = searchExercises(exerciseLibrary({}), 'smith chest', 'All').map((e) => e.name);
    expect(names).toEqual(['Smith Machine Bench Press', 'Smith Machine Incline Press']);
  });

  it('gives assisted dips their own tip', () => {
    expect(tipFor({ n: 'Assisted Dips', k: 'w' }).setUp).toContain('less is harder');
  });
});

describe('plans', () => {
  it('stamps when a day was first planned, keeps it, and drops empty plans', () => {
    expect(toSavedPlan(plan(0, { since: undefined }), NOW)?.since).toBe('2027-01-06');
    expect(toSavedPlan(plan(0), NOW)?.since).toBe('2027-01-01');
    expect(toSavedPlan(plan(0, { ex: [], name: 'Push' }), NOW)).not.toHaveProperty('since');
    expect(toSavedPlan(plan(0, { ex: [] }), NOW)).toBeNull();
  });

  it('moves exercises up and limits set counts', () => {
    const two = plan(0, { ex: [planned('a'), planned('b')] });
    expect(moveExerciseUp(two, 1).ex.map((e) => e.id)).toEqual(['b', 'a']);
    expect(moveExerciseUp(two, 0)).toBe(two);
    expect([parseSetCount(''), parseSetCount('99'), parseSetCount('3')]).toEqual([1, 20, 3]);
  });
});

describe('sessions', () => {
  const started = startSession(plan(2, { name: 'Chest' }), NOW);

  it('starts with blank sets from the plan', () => {
    expect(started).toMatchObject({ day: 2, date: '2027-01-06', name: 'Chest', end: null });
    expect(started.ex[0]).toMatchObject({ goal: 2, sets: [{ w: null, r: null, d: false }, {}] });
  });

  it('needs a weight the first time, then fills blanks from last time', () => {
    expect(toggleSet(started, 0, 0, undefined)).toEqual({ ok: false, missing: 'w' });
    const last = { date: '2027-01-01', sets: [{ w: 100, r: 9 }] };
    // The second set falls back to last time's final set.
    const result = toggleSet(started, 0, 1, last);
    expect(result.ok && result.session.ex[0]?.sets[1]).toEqual({ w: 100, r: 9, d: true });
  });

  it('keeps only ticked sets when finished', () => {
    const result = toggleSet(started, 0, 0, { date: '', sets: [{ w: 90, r: 8 }] });
    if (!result.ok) throw new Error('expected a tick');
    const finished = finishSession(result.session, NOW);
    expect(finished.end).toBe(NOW.getTime());
    expect(finished.ex[0]?.sets).toEqual([{ w: 90, r: 8 }]);
  });

  it('finds the newest earlier performance and ignores workouts in progress', () => {
    const docs = {
      's-1': session('2027-01-02', 5, [{ w: 1, r: 1 }]),
      's-2': session('2027-01-04', 0, [{ w: 2, r: 2 }]),
      's-3': { ...session('2027-01-05', 1, [{ w: 3, r: 3 }]), end: null },
    };
    expect(lastPerformance(docs, 'pec-deck')?.date).toBe('2027-01-04');
    expect(lastPerformance(docs, 'pec-deck', docs['s-2'].start)?.date).toBe('2027-01-02');
  });
});

describe('muscles', () => {
  it('counts sets since Sunday and spreads full-body work', () => {
    const sets = [
      { w: 1, r: 1 },
      { w: 1, r: 1 },
    ];
    const docs = {
      's-1': session('2027-01-02', 5, sets),
      's-2': session('2027-01-03', 6, sets),
      's-3': session('2027-01-04', 0, sets, 'thruster'),
    };
    expect(setsThisWeek(docs, NOW)).toEqual({
      Chest: 2,
      Quads: 2,
      Glutes: 2,
      Back: 2,
      Shoulders: 2,
    });
  });

  it('uses the agreed colour steps', () => {
    expect([0, 1, 5, 6, 11, 12].map(workLevel)).toEqual([0, 1, 1, 2, 2, 3]);
  });
});

describe('rest timer length', () => {
  it('defaults by lift type, then remembers a change within limits', () => {
    const bench = { id: 'bench', n: 'Barbell Bench Press', k: 'w' as const };
    expect(restSeconds({}, bench)).toBe(150);
    expect(restSeconds({}, { ...bench, n: 'Cable Curl' })).toBe(90);
    expect(restSeconds({ settings: withRestSeconds({}, 'bench', 165) }, bench)).toBe(165);
    expect(withRestSeconds({}, 'bench', 0).rest).toEqual({ bench: 15 });
  });
});

describe('profile', () => {
  it('makes initials', () => {
    expect([initials('AG'), initials('ann lee'), initials(' ')]).toEqual(['AG', 'AL', '']);
  });
});

describe('backup', () => {
  it('round-trips', () => {
    const docs = {
      'plan-0': plan(0),
      's-1': session('2027-01-02', 5),
      'x-1': { k: 'x' as const, n: 'Dip', c: 'Chest' as const, kind: 'w' as const },
      settings: { k: 'settings' as const, rest: { a: 90 } },
    };
    expect(parseBackup(serializeBackup(docs))).toEqual(docs);
  });

  it.each([
    'not json',
    '[]',
    '{}',
    '{"hello":{"k":"plan"}}',
    '{"plan-0":{"k":"plan","day":3,"name":"","ex":[]}}',
    '{"s-1":{"k":"session"}}',
    '{"profile":{"k":"profile","name":{}}}',
  ])('rejects %s', (text) => {
    expect(() => parseBackup(text)).toThrow();
  });
});
