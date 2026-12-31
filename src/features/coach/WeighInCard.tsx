import { useState, type FormEvent } from 'react';
import { useToday } from '@/app/useToday';
import { Button } from '@/components/Button';
import { store, useDocs } from '@/data/store';
import { parseWeight, type Body } from '@/domain/coach/body';
import type { NutritionPlan } from '@/domain/coach/nutrition';
import {
  applyCorrection,
  calorieCorrection,
  getWeighIns,
  weighInList,
  weightTrend,
  withoutWeighIn,
  withWeighIn,
} from '@/domain/coach/weighIns';
import { formatShortDate, toDateKey } from '@/domain/dates';
import { getProfile } from '@/domain/profile';
import type { CoachDoc, WeighInsDoc } from '@/domain/types';

const SHOWN = 5;

/** Saves weigh-ins and keeps the profile's weight equal to the newest one. */
function save(doc: WeighInsDoc) {
  const newest = weighInList(doc)[0];
  const profile = getProfile(store.getState().docs);
  store.putAll({
    'weigh-ins': doc,
    profile: newest ? { ...profile, weight: String(newest.lb) } : profile,
  });
}

const signed = (n: number) => `${n > 0 ? '+' : '−'}${Math.abs(n).toFixed(1)}`;

export function WeighInCard({
  answers,
  body,
  plan,
}: {
  answers: CoachDoc;
  body: Body;
  plan: NutritionPlan;
}) {
  const docs = useDocs();
  const today = useToday();
  const [text, setText] = useState('');
  const [problem, setProblem] = useState(false);

  const doc = getWeighIns(docs);
  const entries = weighInList(doc);
  const trend = weightTrend(doc, answers.since, today);
  const correction = trend === null ? 0 : calorieCorrection(trend, plan, body.lb);

  function submit(event: FormEvent) {
    event.preventDefault();
    const lb = parseWeight(text);
    setProblem(lb === null);
    if (lb === null) return;
    save(withWeighIn(doc, toDateKey(today), lb));
    setText('');
  }

  return (
    <section className="card section">
      <h2>Weigh-ins</h2>
      <form className="weigh-form" onSubmit={submit}>
        <label>
          Today's weight (lb)
          <input
            inputMode="decimal"
            autoComplete="off"
            maxLength={6}
            placeholder={String(body.lb)}
            value={text}
            onChange={(event) => setText(event.target.value)}
          />
        </label>
        <Button type="submit" variant="primary">
          Log
        </Button>
      </form>
      {problem && (
        <p className="form-problem" role="alert">
          Enter your weight in pounds.
        </p>
      )}

      {trend === null ? (
        <p className="muted weigh-status">
          The coach needs 4 weigh-ins over at least 2 weeks to read your trend.
        </p>
      ) : (
        <div className="weigh-status">
          <p>
            Your trend is {signed(trend)} lb a week. The plan is{' '}
            {Math.abs(plan.weeklyLb) < 0.05 ? 'to hold steady' : `${signed(plan.weeklyLb)}`}.
          </p>
          {correction === 0 ? (
            <p className="muted">Right on pace. Keep eating the same.</p>
          ) : (
            <>
              <p className="muted">
                Eating {Math.abs(correction)} calories {correction > 0 ? 'more' : 'less'} a day
                should bring you closer. Your next check starts fresh after this.
              </p>
              <Button
                onClick={() => store.put('coach', applyCorrection(answers, correction, today))}
              >
                {correction > 0 ? 'Add' : 'Cut'} {Math.abs(correction)} calories
              </Button>
            </>
          )}
        </div>
      )}

      {entries.slice(0, SHOWN).map(({ date, lb }) => (
        <div className="weigh-entry" key={date}>
          <span className="muted">{formatShortDate(date)}</span>
          <b>{lb} lb</b>
          <Button
            variant="ghost"
            className="small"
            aria-label={`Remove weigh-in from ${formatShortDate(date)}`}
            onClick={() => save(withoutWeighIn(doc, date))}
          >
            Remove
          </Button>
        </div>
      ))}
    </section>
  );
}
