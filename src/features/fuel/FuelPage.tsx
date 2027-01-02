import { Link, useSearchParams } from 'react-router';
import { parseMeal, paths } from '@/app/paths';
import { useToday } from '@/app/useToday';
import { ButtonLink } from '@/components/Button';
import { DayPicker } from '@/components/DayPicker';
import { useDocs } from '@/data/store';
import { parseDateKey, toDateKey } from '@/domain/dates';
import { foodsInMeal, foodsOn, MEAL_NAMES, totalNutrients } from '@/domain/food';
import { formatNumber } from '@/domain/format';
import { MEALS, type Meal } from '@/domain/types';
import { DayTotals } from './DayTotals';
import './fuel.css';
import { WaterCard } from './WaterCard';

export function FuelPage() {
  const docs = useDocs();
  const today = useToday();
  const todayKey = toDateKey(today);
  // The day and meal are in the address, so saving a food comes back to the same place.
  const [params, setParams] = useSearchParams();
  const requested = parseDateKey(params.get('day'));
  const date = requested && requested < todayKey ? requested : todayKey;
  const meal = parseMeal(params.get('meal')) ?? 'breakfast';

  const foods = foodsOn(docs, date);
  const inMeal = foodsInMeal(foods, meal);

  const show = (day: string, nextMeal: Meal) =>
    // Today is left out of the address, so an open page rolls over at midnight.
    setParams({ ...(day === todayKey ? {} : { day }), meal: nextMeal }, { replace: true });

  return (
    <>
      <header className="page-header row row-tight row-spread">
        <h1>Fuel</h1>
        <DayPicker date={date} onChange={(day) => show(day, meal)} />
      </header>
      <DayTotals foods={foods} />
      <WaterCard date={date} />
      <div className="segments meal-tabs" role="group" aria-label="Meals">
        {MEALS.map((m) => (
          <button key={m} type="button" aria-pressed={m === meal} onClick={() => show(date, m)}>
            {MEAL_NAMES[m]}
            <span>{formatNumber(totalNutrients(foodsInMeal(foods, m)).kcal)}</span>
          </button>
        ))}
      </div>
      <section className="section">
        {inMeal.map((food) => (
          <Link className="list-item" key={food.id} to={paths.food(date, meal, food.id)}>
            <span>
              <span className="food-name">{food.name}</span>
              <span className="muted small">
                {formatNumber(food.protein)} g protein, {formatNumber(food.carbs)} g carbs,{' '}
                {formatNumber(food.fat)} g fat
              </span>
            </span>
            <b>{formatNumber(food.kcal)}</b>
          </Link>
        ))}
        {!inMeal.length && (
          <p className="muted meal-empty">
            {meal === 'snacks' ? 'No snacks' : `Nothing for ${meal}`} yet.
          </p>
        )}
        <ButtonLink variant="primary" className="wide" to={paths.food(date, meal)}>
          Add food
        </ButtonLink>
      </section>
    </>
  );
}
