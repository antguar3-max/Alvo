import { expect, it } from 'vitest';
import { isDoc } from './backup';
import { withRestSeconds } from './rest';
import type { Docs } from './types';
import { addDrink, undoDrink, waterGoal, waterOn, withWaterGoal } from './water';

const DATE = '2027-01-04';

it('adds drinks up by day and takes back the last one', () => {
  let docs = addDrink({}, DATE, 8) as Docs;
  docs = { ...docs, ...addDrink(docs, DATE, 24) } as Docs;
  expect(waterOn(docs, DATE)).toBe(32);
  expect(waterOn(docs, '2027-01-05')).toBe(0);
  docs = { ...docs, ...undoDrink(docs, DATE) } as Docs;
  expect(waterOn(docs, DATE)).toBe(8);
  expect(undoDrink(docs, DATE)).toEqual({ [`w-${DATE}`]: null });
  expect(undoDrink({}, DATE)).toEqual({ [`w-${DATE}`]: null });
});

it('keeps the goal and the rest timers apart in settings', () => {
  const timers: Docs = { settings: withRestSeconds({}, 'pec-deck', 90) };
  const docs: Docs = { settings: withWaterGoal(timers, '100') };
  expect(waterGoal(docs)).toBe(100);
  expect(docs.settings).toMatchObject({ rest: { 'pec-deck': 90 } });
  expect(withRestSeconds(docs, 'pec-deck', 120)).toMatchObject({ water: 100 });
  expect(waterGoal({ settings: withWaterGoal(docs, '9999') })).toBe(200);
  expect(waterGoal({ settings: withWaterGoal(docs, '') })).toBeNull();
  expect(waterGoal({})).toBeNull();
});

it('can be backed up and synced, unless part of it is broken', () => {
  const doc = { k: 'water', date: DATE, oz: [8, 16] };
  expect(isDoc(`w-${DATE}`, doc)).toBe(true);
  expect(isDoc('w-2027-01-05', doc)).toBe(false);
  expect(isDoc(`w-${DATE}`, { ...doc, oz: ['8'] })).toBe(false);
  expect(isDoc('settings', { k: 'settings', water: 'lots' })).toBe(false);
});
