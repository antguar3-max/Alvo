import { useState, type FormEvent } from 'react';
import { Button } from '@/components/Button';
import { store, useDocs } from '@/data/store';
import { formatNumber } from '@/domain/format';
import { addDrink, POURS, undoDrink, waterGoal, waterOn, withWaterGoal } from '@/domain/water';

function GoalForm({ goal, onDone }: { goal: number | null; onDone: () => void }) {
  const [text, setText] = useState(goal?.toString() ?? '');

  function submit(event: FormEvent) {
    event.preventDefault();
    store.put('settings', withWaterGoal(store.getState().docs, text));
    onDone();
  }

  return (
    <form className="water-goal" onSubmit={submit}>
      <label className="grow">
        Daily goal (oz)
        <input
          autoFocus
          inputMode="numeric"
          autoComplete="off"
          maxLength={3}
          value={text}
          onChange={(event) => setText(event.target.value)}
        />
      </label>
      <Button type="submit" variant="primary">
        Save
      </Button>
    </form>
  );
}

export function WaterCard({ date }: { date: string }) {
  const docs = useDocs();
  const [editing, setEditing] = useState(false);
  const total = waterOn(docs, date);
  const goal = waterGoal(docs);

  return (
    <section className="card water">
      <div className="row row-tight row-spread">
        <h2>Water</h2>
        <span className="water-total" role="status">
          <b>{formatNumber(total)}</b> {goal ? `of ${goal} oz` : 'oz'}
        </span>
      </div>
      {goal !== null && (
        <div className="day-progress">
          <i style={{ width: `${Math.min(1, total / goal) * 100}%` }} />
        </div>
      )}
      {editing ? (
        <GoalForm goal={goal} onDone={() => setEditing(false)} />
      ) : (
        <>
          <div className="water-pours">
            {POURS.map((oz) => (
              <Button
                key={oz}
                aria-label={`Add ${oz} oz of water`}
                onClick={() => store.putAll(addDrink(store.getState().docs, date, oz))}
              >
                +{oz} oz
              </Button>
            ))}
          </div>
          <div className="row row-tight row-spread water-actions">
            <Button variant="ghost" className="small" onClick={() => setEditing(true)}>
              {goal ? 'Change goal' : 'Set a daily goal'}
            </Button>
            {total > 0 && (
              <Button
                variant="ghost"
                className="small"
                onClick={() => store.putAll(undoDrink(store.getState().docs, date))}
              >
                Undo
              </Button>
            )}
          </div>
        </>
      )}
    </section>
  );
}
