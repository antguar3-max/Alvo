import type { Body } from '@/domain/coach/body';
import type { NutritionNote, NutritionPlan } from '@/domain/coach/nutrition';
import { formatNumber, pluralize } from '@/domain/format';
import type { CoachDoc, CoachGoal } from '@/domain/types';

const TITLES: Record<CoachGoal, string> = {
  lose: 'Lose fat, keep muscle',
  build: 'Build muscle, stay lean',
  recomp: 'Build and lean out',
  strength: 'Get stronger',
  health: 'Stay strong and healthy',
};

const NOTES: Record<NutritionNote, string> = {
  'too-lean-to-cut':
    'You are already lean for your height, so this plan holds your weight instead of cutting.',
  'goal-weight-too-low':
    'Your goal weight is under the healthy range for your height. Please pick a higher one, or talk to a doctor.',
  'goal-direction':
    'Your goal weight and your main goal point in opposite directions. Edit your answers if one is out of date.',
  floor:
    'Calories stop at a safe minimum, so you may lose more slowly. Walking more is the better way to speed up.',
};

function pace(plan: NutritionPlan) {
  if (Math.abs(plan.weeklyLb) < 0.05) return 'Hold steady';
  return `${plan.weeklyLb > 0 ? '+' : '−'}${Math.abs(plan.weeklyLb).toFixed(1)} lb`;
}

interface Props {
  answers: CoachDoc;
  body: Body;
  plan: NutritionPlan | null;
}

export function PlanSummary({ answers, body, plan }: Props) {
  if (!plan) {
    return (
      <section className="coach-hero">
        <span>Your plan</span>
        <h2>{TITLES[answers.goal]}</h2>
        <p>
          {answers.caution
            ? 'You answered yes to a health question. Check with your doctor before you train harder or change how you eat. The coach leaves out calories and protein so your doctor can set them.'
            : 'You are under 18 and still growing, so the coach leaves out calorie targets. Eat regular meals, train with good form, and ask a doctor before trying to change your weight.'}
        </p>
      </section>
    );
  }
  return (
    <section className="coach-hero">
      <span>Your plan</span>
      <h2>{TITLES[plan.phase]}</h2>
      <div className="coach-numbers">
        <div>
          <b>{formatNumber(plan.calories)}</b>
          <span>calories a day</span>
        </div>
        <div>
          <b>
            {plan.protein.low}–{plan.protein.high} g
          </b>
          <span>protein a day</span>
        </div>
        <div>
          <b>{pace(plan)}</b>
          <span>{Math.abs(plan.weeklyLb) < 0.05 ? 'body weight' : 'a week'}</span>
        </div>
        <div>
          <b>{plan.fatMin} g+</b>
          <span>fat a day</span>
        </div>
      </div>
      {plan.weeksToGoal !== null && body.goalLb !== null && (
        <p>
          About {pluralize(plan.weeksToGoal, 'week')} from {body.lb} to {body.goalLb} lb at this
          pace.
        </p>
      )}
      <p>
        You burn about {formatNumber(plan.maintenance)} a day. Fill the rest of your calories with
        carbs and foods you like.
      </p>
      {plan.notes.map((note) => (
        <p className="coach-note" key={note}>
          {NOTES[note]}
        </p>
      ))}
    </section>
  );
}
