import { useRef } from 'react';
import { paths } from '@/app/paths';
import { ButtonLink } from '@/components/Button';
import { Icon } from '@/components/Icon';
import { PageHeader } from '@/components/PageHeader';
import { useDocs } from '@/data/store';
import { DAY_NAMES } from '@/domain/dates';
import { exerciseLibrary, searchExercises } from '@/domain/exercises';
import { CATEGORIES } from '@/domain/types';
import { usePicker } from './picker';

export function ExerciseListPage() {
  const { day, plan, query, setQuery, category, setCategory, added, add, remove } = usePicker();
  const searchBox = useRef<HTMLInputElement>(null);
  const results = searchExercises(exerciseLibrary(useDocs()), query, category);
  const planned = new Set(plan.ex.map((e) => e.id));

  return (
    <>
      <PageHeader
        title="Exercises"
        back={{ to: paths.editDay(day), label: `Back to ${DAY_NAMES[day]}` }}
      />
      <input
        ref={searchBox}
        type="search"
        placeholder="Search by name or equipment"
        aria-label="Search exercises"
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="off"
        spellCheck={false}
        value={query}
        onChange={(event) => setQuery(event.target.value)}
      />
      <div className="category-chips">
        {(['All', ...CATEGORIES] as const).map((c) => (
          <button
            type="button"
            className="chip"
            key={c}
            aria-pressed={c === category}
            onClick={() => setCategory(c)}
          >
            {c}
          </button>
        ))}
      </div>
      <div className="exercise-list">
        {results.map((exercise) => {
          const isPlanned = planned.has(exercise.id);
          return (
            <button
              type="button"
              key={exercise.id}
              aria-pressed={isPlanned}
              disabled={isPlanned && !added.includes(exercise.id)}
              // Keeps focus in the search box until the click lands. Leaving it lets autocorrect
              // rewrite the search, which would swap this exercise out from under the tap.
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => {
                if (isPlanned) remove(exercise.id);
                else add(exercise);
                // Puts the phone keyboard away.
                searchBox.current?.blur();
              }}
            >
              <span>
                {exercise.name}
                <br />
                <span className="muted small">
                  {exercise.category}, {exercise.equipment.toLowerCase()}
                </span>
              </span>
              <span className="exercise-state">
                {isPlanned ? <Icon name="tick" size={20} /> : 'Add'}
              </span>
            </button>
          );
        })}
        {!results.length && <p className="muted no-match">No match in the database.</p>}
        <div className="create-own">
          <ButtonLink to={paths.newExercise(day)}>Create your own exercise</ButtonLink>
        </div>
      </div>
      <div className="bottom-bar">
        <div className="row row-tight">
          <ButtonLink variant="primary" className="grow" to={paths.editDay(day)}>
            {added.length ? `Done, ${added.length} added` : 'Done'}
          </ButtonLink>
        </div>
      </div>
    </>
  );
}
