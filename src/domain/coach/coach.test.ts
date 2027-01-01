import { describe, expect, it } from 'vitest';
import { plan, planned } from '@/test/builders';
import { parseBackup, serializeBackup } from '../backup';
import { addDays, toDateKey } from '../dates';
import { exerciseLibrary } from '../exercises';
import { getProfile } from '../profile';
import type { CoachDoc, Docs } from '../types';
import { buildAdvice, topPriorities } from './advice';
import { getBody, type Body } from './body';
import { planNutrition, restingCalories } from './nutrition';
import { RESEARCH } from './research';
import {
  COACHED_MUSCLES,
  muscleStatus,
  PICKS,
  plannedWeeklySets,
  stressesSoreArea,
  suggestDay,
  targetSets,
} from './volume';
import { applyCorrection, calorieCorrection, weightTrend, withWeighIn } from './weighIns';

const NOW = new Date(2027, 2, 1, 9);

const answers = (change: Partial<CoachDoc> = {}): CoachDoc => ({
  k: 'coach',
  goal: 'build',
  sex: 'm',
  age: 30,
  experience: 'some',
  days: 4,
  activity: 'mixed',
  cardio: 150,
  sleep: 8,
  proteinMeals: 4,
  focus: [],
  sore: [],
  creatine: true,
  caution: false,
  since: '2027-01-01',
  adjust: 0,
  ...change,
});

function body(weight = '170', target = '', ft = '5', inch = '10'): Body {
  const profile = { ...getProfile({}), weight, target, ft, inch };
  const result = getBody(profile);
  if (!result) throw new Error('bad test body');
  return result;
}

describe('body', () => {
  it('needs a believable weight and height', () => {
    expect(getBody(getProfile({}))).toBeNull();
    expect(getBody({ ...getProfile({}), weight: '17', ft: '5' })).toBeNull();
    expect(body().bmi).toBeCloseTo(24.4, 1);
  });
});

describe('nutrition', () => {
  it('uses Mifflin-St Jeor', () => {
    // 80 kg, 180 cm, 30 years: 800 + 1125 - 150 + 5
    const b = { ...body(), kg: 80, cm: 180 };
    expect(restingCalories(b, { sex: 'm', age: 30 })).toBe(1780);
    expect(restingCalories(b, { sex: 'f', age: 30 })).toBe(1614);
  });

  it('gains inside the researched 0.25 to 0.5% a week, slower when advanced', () => {
    const b = body('170', '180');
    const some = planNutrition(answers(), b)!;
    expect(some.weeklyLb / b.lb).toBeGreaterThan(0.0025);
    expect(some.weeklyLb / b.lb).toBeLessThan(0.005);
    expect(some.weeksToGoal).toBe(Math.ceil(10 / some.weeklyLb));
    const advanced = planNutrition(answers({ experience: 'advanced' }), b)!;
    expect(advanced.weeklyLb).toBeLessThan(some.weeklyLb);
  });

  it('never cuts more than 500 a day or below the safe minimum', () => {
    for (const weight of ['130', '160', '200', '300', '450']) {
      for (const sex of ['m', 'f'] as const) {
        for (const activity of ['sitting', 'labor'] as const) {
          for (const age of [18, 45, 90]) {
            const a = answers({ goal: 'lose', sex, activity, age });
            const b = body(weight, '', '5', '4');
            const p = planNutrition(a, b)!;
            // Both ends are rounded to 50.
            expect(p.maintenance - p.calories).toBeLessThanOrEqual(500);
            const minimum = Math.min(p.maintenance, sex === 'm' ? 1500 : 1200);
            expect(p.calories).toBeGreaterThanOrEqual(minimum);
            expect(p.weeklyLb).toBeLessThanOrEqual(0);
          }
        }
      }
    }
  });

  it('refuses to cut someone already lean, and flags unsafe or conflicting goal weights', () => {
    const lean = planNutrition(answers({ goal: 'lose' }), body('135'))!;
    expect(lean.phase).toBe('health');
    expect(lean.calories).toBe(lean.maintenance);
    expect(lean.notes).toContain('too-lean-to-cut');
    const low = planNutrition(answers({ goal: 'lose' }), body('170', '120'))!;
    expect(low.notes).toContain('goal-weight-too-low');
    expect(low.weeksToGoal).toBeNull();
    const wrongWay = planNutrition(answers({ goal: 'lose' }), body('170', '190'))!;
    expect(wrongWay.notes).toContain('goal-direction');
  });

  it('gives no numbers to minors or with a health flag', () => {
    expect(planNutrition(answers({ age: 17 }), body())).toBeNull();
    expect(planNutrition(answers({ caution: true }), body())).toBeNull();
  });

  it('raises protein when losing, and caps it at high body weights', () => {
    const build = planNutrition(answers(), body())!.protein;
    const lose = planNutrition(answers({ goal: 'lose' }), body())!.protein;
    expect(build).toEqual({ low: 125, high: 170, perMeal: 35 });
    expect(lose.low).toBeGreaterThan(build.low);
    const heavy = planNutrition(answers({ goal: 'lose' }), body('300'))!.protein;
    const heavier = planNutrition(answers({ goal: 'lose' }), body('400'))!.protein;
    expect(heavier).toEqual(heavy);
  });
});

describe('weigh-ins', () => {
  const log = (weights: [daysAgo: number, lb: number][]) =>
    weights.reduce((doc, [ago, lb]) => withWeighIn(doc, toDateKey(addDays(NOW, -ago)), lb), {
      k: 'weigh' as const,
      log: {},
    });

  it('waits for 4 weigh-ins over 2 weeks', () => {
    expect(
      weightTrend(
        log([
          [13, 170],
          [9, 170],
          [5, 170],
          [0, 170],
        ]),
        '',
        NOW,
      ),
    ).toBeNull();
    expect(
      weightTrend(
        log([
          [14, 170],
          [7, 170],
          [0, 170],
        ]),
        '',
        NOW,
      ),
    ).toBeNull();
  });

  it('reads the weekly trend and ignores entries from before the plan', () => {
    const doc = log([
      [21, 200],
      [15, 170],
      [14, 170],
      [7, 171],
      [3, 171.6],
      [0, 172],
    ]);
    const since = toDateKey(addDays(NOW, -14));
    expect(weightTrend(doc, since, NOW)).toBeCloseTo(1, 1);
  });

  it('corrects toward the plan in small steps, and leaves small misses alone', () => {
    const p = { weeklyLb: 0.5 };
    expect(calorieCorrection(0.4, p, 170)).toBe(0);
    expect(calorieCorrection(0, p, 170)).toBe(200);
    expect(calorieCorrection(1, p, 170)).toBe(-200);
    expect(calorieCorrection(-3, p, 170)).toBe(200);
    expect(calorieCorrection(-2.5, { weeklyLb: -1 }, 170)).toBe(200);
  });

  it('moves the calorie target and restarts the trend when applied', () => {
    const a = applyCorrection(answers(), 200, NOW);
    expect(a).toMatchObject({ adjust: 200, since: '2027-03-01' });
    const before = planNutrition(answers(), body())!.calories;
    expect(planNutrition(a, body())!.calories).toBe(before + 200);
  });
});

describe('volume', () => {
  const docs: Docs = {
    'plan-0': plan(0, {
      ex: [
        planned('barbell-bench-press'),
        planned('lat-pulldown'),
        planned('straight-arm-pulldown'),
      ],
    }),
  };

  it('counts helping muscles as half a set', () => {
    expect(plannedWeeklySets(docs)).toMatchObject({
      Chest: 2,
      Triceps: 1,
      Shoulders: 1,
      Back: 4,
      Biceps: 1,
      Quads: 0,
    });
  });

  it('only offers real exercises for the right muscle', () => {
    const library = new Map(exerciseLibrary({}).map((e) => [e.id, e]));
    for (const muscle of COACHED_MUSCLES) {
      for (const id of PICKS[muscle]) expect(library.get(id)?.category, id).toBe(muscle);
    }
  });

  it('always has something to offer, whatever is sore', () => {
    const sore = answers({ sore: ['shoulders', 'elbows', 'back', 'knees'], focus: ['Quads'] });
    for (const status of muscleStatus({}, sore)) {
      expect(status.suggestions.length, status.muscle).toBeGreaterThan(0);
      for (const e of status.suggestions) expect(stressesSoreArea(e.name, sore.sore)).toBe(false);
    }
  });

  it('skips exercises already planned and muscles at their target', () => {
    const back = muscleStatus(docs, answers()).find((m) => m.muscle === 'Back')!;
    expect(back.suggestions.map((e) => e.id)).not.toContain('lat-pulldown');
    const full = { 'plan-0': plan(0, { ex: [planned('lat-pulldown', { sets: 10 })] }) };
    expect(muscleStatus(full, answers()).find((m) => m.muscle === 'Back')!.suggestions).toEqual([]);
  });

  it('raises targets for muscles to bring up', () => {
    expect(targetSets(answers({ focus: ['Chest'] }), 'Chest')).toBe(14);
    expect(targetSets(answers(), 'Chest')).toBe(10);
  });

  it('prefers the day that trains the muscle, then a free day over a full one', () => {
    const four = plan(6, { ex: ['a', 'b', 'c', 'pec-deck'].map((id) => planned(id)) });
    expect(suggestDay({ 'plan-6': four }, 'Chest', answers())).toBe(6);
    expect(suggestDay({ 'plan-6': four }, 'Back', answers())).toBe(0);
    const resting = { 'plan-6': four, 'plan-0': plan(0, { ex: [], rest: true }) };
    expect(suggestDay(resting, 'Back', answers())).toBe(1);
    expect(suggestDay({ 'plan-6': four }, 'Back', answers({ days: 1 }))).toBe(6);
  });
});

describe('advice', () => {
  const ids = (a: CoachDoc, docs: Docs = {}) =>
    topPriorities(buildAdvice(docs, a, body(), NOW)).map((x) => x.id);

  it('puts the biggest problem first and stops at three', () => {
    const a = answers({ sleep: 5.5, proteinMeals: 1, cardio: 0, creatine: false });
    expect(ids(a)).toEqual(['sleep', 'volume', 'protein']);
  });

  it('warns about planned exercises that load a sore area', () => {
    const docs = { 'plan-0': plan(0, { ex: [planned('skull-crusher', { n: 'Skull Crusher' })] }) };
    expect(ids(answers({ sore: ['elbows'] }), docs)[0]).toBe('volume');
    const all = buildAdvice(docs, answers({ sore: ['elbows'] }), body(), NOW);
    expect(all.find((x) => x.id === 'sore')?.body).toContain('Skull Crusher');
  });

  it('holds back hard training and food advice with a health flag', () => {
    const advice = buildAdvice({}, answers({ caution: true, sleep: 5.5 }), body(), NOW);
    expect(advice.some((x) => x.topic === 'Food')).toBe(false);
    for (const id of ['volume', 'effort', 'overload', 'load', 'cardio']) {
      expect(advice.map((x) => x.id)).not.toContain(id);
    }
  });

  it('backs every claim with a study unless it is marked as judgment', () => {
    for (const goal of ['lose', 'build', 'recomp', 'strength', 'health'] as const) {
      const a = answers({ goal, sore: ['knees'], activity: 'sitting', sleep: 5.5, cardio: 0 });
      for (const x of buildAdvice({}, a, body('190'), NOW)) {
        if (x.evidence !== 'judgment') expect(x.studies.length, x.id).toBeGreaterThan(0);
      }
    }
  });

  it('links every study to a secure page', () => {
    for (const s of Object.values(RESEARCH)) expect(s.url).toMatch(/^https:\/\//);
  });
});

it('backs up coach data and rejects damaged copies', () => {
  const docs: Docs = {
    coach: answers({ focus: ['Back'], sore: ['knees'] }),
    'weigh-ins': { k: 'weigh', log: { '2027-01-02': 170.5 } },
  };
  expect(parseBackup(serializeBackup(docs))).toEqual(docs);
  const bad = { coach: { ...answers(), goal: 'fly' } };
  expect(() => parseBackup(JSON.stringify(bad))).toThrow();
  expect(() => parseBackup('{"weigh-ins":{"k":"weigh","log":{"x":1}}}')).toThrow();
});
