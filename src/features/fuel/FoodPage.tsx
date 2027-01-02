import { useRef, useState, type FormEvent } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router';
import { parseMeal, paths } from '@/app/paths';
import { useToday } from '@/app/useToday';
import { Button } from '@/components/Button';
import { useConfirm } from '@/components/confirm';
import { PageHeader } from '@/components/PageHeader';
import { store, useDocs } from '@/data/store';
import { parseDateKey, toDateKey } from '@/domain/dates';
import {
  draftCalories,
  foodsOn,
  MACROS,
  MEAL_NAMES,
  readDraft,
  removeFood,
  saveFood,
  type FoodDraft,
  type Macro,
} from '@/domain/food';
import type { FoodEntry, Meal } from '@/domain/types';
import { saveAndReward } from '@/features/level/rewards';
import './fuel.css';

const MACRO_NAMES: Record<Macro, string> = { protein: 'Protein', carbs: 'Carbs', fat: 'Fat' };

const EMPTY: FoodDraft = { name: '', kcal: '', protein: '', carbs: '', fat: '' };

const toDraft = (food: FoodEntry): FoodDraft => ({
  name: food.name,
  kcal: String(food.kcal),
  protein: String(food.protein),
  carbs: String(food.carbs),
  fat: String(food.fat),
});

function FoodForm({ date, meal, food }: { date: string; meal: Meal; food?: FoodEntry }) {
  const navigate = useNavigate();
  const confirm = useConfirm();
  const form = useRef<HTMLFormElement>(null);
  const [draft, setDraft] = useState(food ? toDraft(food) : EMPTY);
  const [problem, setProblem] = useState('');
  const back = paths.fuel(date, meal);

  const box = (key: keyof FoodDraft) => ({
    name: key,
    value: draft[key],
    autoComplete: 'off',
    onChange: (event: { target: HTMLInputElement }) => {
      setDraft({ ...draft, [key]: event.target.value });
      setProblem('');
    },
  });

  function submit(event: FormEvent) {
    event.preventDefault();
    const result = readDraft(draft);
    if (!result.ok) {
      const { missing } = result;
      setProblem(
        missing === 'name'
          ? 'Enter a name for the food.'
          : `Enter the ${missing} in grams. 0 is fine.`,
      );
      form.current?.querySelector<HTMLInputElement>(`[name=${missing}]`)?.focus();
      return;
    }
    const saved = { id: food?.id ?? String(Date.now()), meal, ...result.food };
    saveAndReward(saveFood(store.getState().docs, date, saved));
    void navigate(back, { replace: true });
  }

  async function remove(entry: FoodEntry) {
    const agreed = await confirm({
      title: `Delete ${entry.name}?`,
      body: 'This takes it out of this day.',
      confirmLabel: 'Delete',
    });
    if (!agreed) return;
    store.putAll(removeFood(store.getState().docs, date, entry.id));
    void navigate(back, { replace: true });
  }

  return (
    <>
      <PageHeader
        title={food ? 'Edit food' : `Add to ${MEAL_NAMES[meal].toLowerCase()}`}
        back={{ to: back, label: 'Back to Fuel' }}
      />
      <form className="stack" ref={form} onSubmit={submit} noValidate>
        <label>
          Food name
          <input {...box('name')} maxLength={60} autoCorrect="off" />
        </label>
        <div className="macro-fields">
          {MACROS.map((key) => (
            <label key={key}>
              {MACRO_NAMES[key]} (g)
              <input {...box(key)} inputMode="decimal" maxLength={6} />
            </label>
          ))}
        </div>
        <label>
          Calories
          <input
            {...box('kcal')}
            inputMode="decimal"
            maxLength={6}
            placeholder={draftCalories(draft)?.toString()}
            aria-describedby="kcal-help"
          />
        </label>
        <p className="muted small" id="kcal-help">
          Leave calories blank to work them out from the macros.
        </p>
        <p className="form-problem" role="alert">
          {problem}
        </p>
        <Button type="submit" variant="primary">
          {food ? 'Save' : 'Add food'}
        </Button>
        {food && (
          <Button variant="ghost" className="danger" onClick={() => remove(food)}>
            Delete food
          </Button>
        )}
      </form>
    </>
  );
}

/** Adds a food, or edits one when the address has its id. */
export function FoodPage() {
  const docs = useDocs();
  const today = toDateKey(useToday());
  const params = useParams();
  const date = parseDateKey(params.date);
  const meal = parseMeal(params.meal);
  if (!date || !meal || date > today) return <Navigate to={paths.fuel()} replace />;
  if (!params.id) return <FoodForm date={date} meal={meal} />;
  const food = foodsOn(docs, date).find((f) => f.id === params.id);
  if (!food) return <Navigate to={paths.fuel(date, meal)} replace />;
  return <FoodForm key={food.id} date={date} meal={meal} food={food} />;
}
