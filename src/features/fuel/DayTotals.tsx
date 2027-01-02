import { Link } from 'react-router';
import { paths } from '@/app/paths';
import { useDocs } from '@/data/store';
import { getAnswers, getBody } from '@/domain/coach/body';
import { planNutrition } from '@/domain/coach/nutrition';
import { totalNutrients } from '@/domain/food';
import { formatNumber } from '@/domain/format';
import { getProfile } from '@/domain/profile';
import type { FoodEntry } from '@/domain/types';

/** The day so far, next to the Coach's targets when it has set some. */
export function DayTotals({ foods }: { foods: FoodEntry[] }) {
  const docs = useDocs();
  const answers = getAnswers(docs);
  const body = getBody(getProfile(docs));
  const plan = answers && body ? planNutrition(answers, body) : null;
  const total = totalNutrients(foods);
  const left = plan ? Math.round(plan.calories) - Math.round(total.kcal) : 0;

  return (
    <section className="card">
      <p className="day-calories">
        <b>{formatNumber(total.kcal)}</b>
        <span>
          {plan ? `of ${formatNumber(plan.calories)} calories` : 'calories'}
          {plan && (
            <span className="muted">
              {formatNumber(Math.abs(left))} {left < 0 ? 'over' : 'left'}
            </span>
          )}
        </span>
      </p>
      {plan && (
        <div className="day-progress">
          <i style={{ width: `${Math.min(1, total.kcal / plan.calories) * 100}%` }} />
        </div>
      )}
      <div className="day-macros">
        <div>
          <b>{formatNumber(total.protein)} g</b>
          <span>Protein</span>
          {plan && (
            <span>
              Goal {plan.protein.low}–{plan.protein.high}
            </span>
          )}
        </div>
        <div>
          <b>{formatNumber(total.carbs)} g</b>
          <span>Carbs</span>
        </div>
        <div>
          <b>{formatNumber(total.fat)} g</b>
          <span>Fat</span>
          {plan && <span>Goal {plan.fatMin}+</span>}
        </div>
      </div>
      {!(answers && body) && (
        <p className="muted small section">
          <Link className="link" to={paths.coach}>
            Set up Coach
          </Link>{' '}
          to see your calorie and protein goals here.
        </p>
      )}
    </section>
  );
}
