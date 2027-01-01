import { Navigate, useNavigate } from 'react-router';
import { paths } from '@/app/paths';
import { Button, ButtonLink } from '@/components/Button';
import { useConfirm } from '@/components/confirm';
import { DraftInput } from '@/components/DraftInput';
import { PageHeader } from '@/components/PageHeader';
import { store } from '@/data/store';
import { DAY_NAMES } from '@/domain/dates';
import { TARGET_LABEL } from '@/domain/format';
import {
  moveExerciseUp,
  parseSetCount,
  planId,
  removeExercise,
  updateExercise,
} from '@/domain/plan';
import './planner.css';
import { usePlanEditor } from './usePlanEditor';

export function EditDayPage() {
  const editor = usePlanEditor();
  const confirm = useConfirm();
  const navigate = useNavigate();
  if (!editor) return <Navigate to={paths.week()} replace />;
  const { day, plan, save } = editor;

  async function clearDay() {
    const agreed = await confirm({
      title: `Clear ${DAY_NAMES[day]}?`,
      body: 'This removes everything planned. Logged workouts stay in your history.',
      confirmLabel: 'Clear day',
    });
    if (!agreed) return;
    store.put(planId(day), null);
    void navigate(paths.week(day));
  }

  return (
    <>
      <PageHeader title={DAY_NAMES[day]} back={{ to: paths.week(day), label: 'Back to week' }} />
      <label>
        Workout name
        <DraftInput
          maxLength={30}
          placeholder="Push, Legs, Arms…"
          value={plan.name}
          onCommit={(name) => save((p) => ({ ...p, name }))}
        />
      </label>
      <div className="planned-list">
        {plan.ex.map((exercise, index) => (
          <div className="card" key={exercise.id}>
            <div className="row row-tight row-spread">
              <h2>{exercise.n}</h2>
              <div className="planned-actions">
                {index > 0 && (
                  <Button
                    variant="ghost"
                    className="small"
                    aria-label={`Move ${exercise.n} up`}
                    onClick={() => save((p) => moveExerciseUp(p, index))}
                  >
                    Move up
                  </Button>
                )}
                <Button
                  variant="ghost"
                  className="small"
                  aria-label={`Remove ${exercise.n}`}
                  onClick={() => save((p) => removeExercise(p, exercise.id))}
                >
                  Remove
                </Button>
              </div>
            </div>
            <div className="target-fields">
              <label>
                Sets
                <DraftInput
                  inputMode="numeric"
                  maxLength={7}
                  value={String(exercise.sets)}
                  normalize={(text) => String(parseSetCount(text))}
                  onCommit={(sets) => save((p) => updateExercise(p, index, { sets: Number(sets) }))}
                />
              </label>
              <label>
                {TARGET_LABEL[exercise.k]}
                <DraftInput
                  maxLength={7}
                  value={exercise.reps}
                  onCommit={(reps) => save((p) => updateExercise(p, index, { reps }))}
                />
              </label>
              {exercise.k === 'c' && (
                <label>
                  Miles
                  <DraftInput
                    inputMode="decimal"
                    maxLength={7}
                    value={exercise.weight}
                    onCommit={(weight) => save((p) => updateExercise(p, index, { weight }))}
                  />
                </label>
              )}
            </div>
          </div>
        ))}
        {!plan.ex.length && (
          <p className="muted">No exercises yet. Add the first one from the database.</p>
        )}
      </div>
      <div className="row section">
        <ButtonLink variant={plan.ex.length ? undefined : 'primary'} to={paths.exercises(day)}>
          Add exercises
        </ButtonLink>
        {(plan.ex.length > 0 || plan.name || plan.rest) && (
          <Button variant="ghost" className="danger" onClick={clearDay}>
            Clear day
          </Button>
        )}
      </div>
      <div className="bottom-bar">
        <div className="row row-tight">
          <ButtonLink variant="primary" className="grow" to={paths.week(day)}>
            Done
          </ButtonLink>
        </div>
      </div>
    </>
  );
}
