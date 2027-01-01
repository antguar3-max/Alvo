import { useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import { paths } from '@/app/paths';
import { Button } from '@/components/Button';
import { PageHeader } from '@/components/PageHeader';
import { store } from '@/data/store';
import { CATEGORIES, type Category, type ExerciseKind } from '@/domain/types';
import { usePicker } from './picker';

const KIND_LABELS: Record<ExerciseKind, string> = {
  w: 'Weight and reps',
  b: 'Bodyweight reps',
  t: 'Time held',
  c: 'Distance and time',
};

export function NewExercisePage() {
  const picker = usePicker();
  const navigate = useNavigate();
  const nameInput = useRef<HTMLInputElement>(null);
  const [name, setName] = useState(picker.query);
  const [category, setCategory] = useState<Category>(
    picker.category === 'All' ? 'Chest' : picker.category,
  );
  const [kind, setKind] = useState<ExerciseKind>('w');

  function create() {
    const trimmed = name.trim();
    if (!trimmed) return nameInput.current?.focus();
    const id = `x-${Date.now()}`;
    store.put(id, { k: 'x', n: trimmed, c: category, kind });
    picker.add({ id, name: trimmed, kind });
    picker.setQuery('');
    void navigate(paths.exercises(picker.day));
  }

  return (
    <>
      <PageHeader
        title="New exercise"
        back={{ to: paths.exercises(picker.day), label: 'Back to exercises' }}
      />
      <div className="new-exercise">
        <label>
          Name
          <input
            ref={nameInput}
            maxLength={50}
            autoCorrect="off"
            spellCheck={false}
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
        </label>
        <label>
          Category
          <select value={category} onChange={(e) => setCategory(e.target.value as Category)}>
            {CATEGORIES.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
        <label>
          Track by
          <select value={kind} onChange={(e) => setKind(e.target.value as ExerciseKind)}>
            {Object.entries(KIND_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <div>
          <Button variant="primary" onClick={create}>
            Create and add
          </Button>
        </div>
      </div>
    </>
  );
}
