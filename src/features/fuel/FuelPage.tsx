import { Link, useSearchParams } from 'react-router';
import { parseMeal, paths } from '@/app/paths';
import { useToday } from '@/app/useToday';
import { Button, ButtonLink } from '@/components/Button';
import { Icon } from '@/components/Icon';
import { useDocs } from '@/data/store';
import { addDays, fromDateKey, parseDateKey, toDateKey } from '@/domain/dates';
import { foodsInMeal, foodsOn, MEAL_NAMES, totalNutrients } from '@/domain/food';
import { formatNumber } from '@/domain/format';
import { MEALS, type Meal } from '@/domain/types';
import { DayTotals } from './DayTotals';
import './fuel.css';
import { WaterCard } from './WaterCard';

function dayTitle(date: string, today: Date) {
  if (date === toDateKey(today)) return 'Today';
  if (date === toDateKey(addDays(today, -1))) return 'Yesterday';
  return fromDateKey(date).toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
}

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
  const move = (days: number) => show(toDateKey(addDays(fromDateKey(date), days)), meal);

  return (
    <>
      <header className="page-header row row-tight row-spread">
        <h1>Fuel</h1>
        <div className="row row-tight day-picker">
          <Button aria-label="Previous day" onClick={() => move(-1)}>
            <Icon name="previous" size={20} />
          </Button>
          <span aria-live="polite">{dayTitle(date, today)}</span>
          <Button aria-label="Next day" disabled={date === todayKey} onClick={() => move(1)}>
            <Icon name="next" size={20} />
          </Button>
        </div>
      </header>
      <DayTotals foods={foods} />
      <WaterCard date={date} />
      <div className="meal-tabs" role="group" aria-label="Meals">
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
