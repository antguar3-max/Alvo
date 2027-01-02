import { Navigate, useParams } from 'react-router';
import { paths } from '@/app/paths';
import { Button, ButtonLink } from '@/components/Button';
import { useConfirm } from '@/components/confirm';
import { store, useDocs } from '@/data/store';
import { formatTarget, pluralize, SET_COLUMNS } from '@/domain/format';
import { restSeconds } from '@/domain/rest';
import {
  addSet,
  countSets,
  countTickedSets,
  finishSession,
  isExerciseDone,
  lastPerformance,
  removeLastSet,
  suggestSet,
  toggleSet,
  updateSet,
} from '@/domain/sessions';
import type { SessionDoc } from '@/domain/types';
import { saveAndReward } from '@/features/level/rewards';
import { FormTips } from './FormTips';
import { LastTime } from './LastTime';
import { RestBar } from './RestBar';
import { restTimer } from './restTimer';
import { SetRow } from './SetRow';
import { StepBar } from './StepBar';
import './workout.css';

/** One exercise of a workout in progress. */
export function WorkoutPage() {
  const { id = '', step: stepParam } = useParams();
  const docs = useDocs();
  const confirm = useConfirm();
  const doc = docs[id];

  // Finishing or discarding changes the saved workout, and these redirects do the rest.
  if (doc?.k !== 'session') return <Navigate to={paths.week()} replace />;
  if (doc.end !== null) return <Navigate to={paths.session(id)} replace />;
  const session = doc;

  const step = Math.min(Math.max(0, (Number(stepParam) || 1) - 1), session.ex.length - 1);
  const exercise = session.ex[step];
  if (!exercise) return <Navigate to={paths.week()} replace />;

  const last = lastPerformance(docs, exercise.id, session.start);
  const next = session.ex[step + 1];
  const columns = SET_COLUMNS[exercise.k];
  const save = (changed: SessionDoc) => store.put(id, changed);

  /** Returns the box to fill in first, if the set can't be ticked yet. */
  function tick(setIndex: number) {
    const result = toggleSet(session, step, setIndex, last);
    if (!result.ok) return result.missing;
    save(result.session);
    if (result.ticked && exercise) restTimer.start(restSeconds(docs, exercise));
    else restTimer.dismiss();
    return undefined;
  }

  async function finish() {
    const left = countSets(session) - countTickedSets(session);
    if (left === countSets(session)) {
      await confirm({
        title: 'No sets ticked yet',
        body: 'Tick each set as you do it, then finish.',
        confirmLabel: 'OK',
      });
      return;
    }
    const agreed =
      !left ||
      (await confirm({
        title: 'Finish workout?',
        body: `${pluralize(left, 'set')} not ticked will be left out.`,
        confirmLabel: 'Finish',
      }));
    if (!agreed) return;
    restTimer.stop();
    saveAndReward({ [id]: finishSession(session, new Date()) });
  }

  async function discard() {
    const agreed = await confirm({
      title: 'Discard this workout?',
      body: 'The sets you logged in it will be deleted.',
      confirmLabel: 'Discard',
    });
    if (!agreed) return;
    restTimer.stop();
    store.put(id, null);
  }

  return (
    // The key resets half-typed inputs when moving to another exercise.
    <div className="workout" key={step}>
      <header className="page-header">
        <div className="row row-tight row-spread">
          <ButtonLink variant="ghost" to={paths.week()}>
            Leave
          </ButtonLink>
          <span className="muted">
            {session.name}, {step + 1} of {session.ex.length}
          </span>
        </div>
        <StepBar sessionId={id} exercises={session.ex} step={step} />
        <h1>{exercise.n}</h1>
        <p className="muted target">
          Target {formatTarget(exercise.k, { ...exercise, sets: exercise.goal })}
        </p>
      </header>

      <LastTime kind={exercise.k} last={last} />

      <section className="card">
        <h2>Today</h2>
        <div className="set-row set-head">
          <span>Set</span>
          <span>{columns.w}</span>
          <span>{columns.r}</span>
          <span />
        </div>
        {exercise.sets.map((set, index) => (
          <SetRow
            key={index}
            number={index + 1}
            columns={columns}
            set={set}
            suggestion={suggestSet(exercise, index, last)}
            onChange={(change) => save(updateSet(session, step, index, change))}
            onTick={() => tick(index)}
          />
        ))}
        <div className="set-actions">
          <Button variant="ghost" className="small" onClick={() => save(addSet(session, step))}>
            Add set
          </Button>
          {exercise.sets.length > 1 && (
            <Button
              variant="ghost"
              className="small"
              onClick={() => save(removeLastSet(session, step))}
            >
              Remove last set
            </Button>
          )}
        </div>
      </section>

      <FormTips exercise={exercise} />

      <Button variant="ghost" className="danger" onClick={discard}>
        Discard workout
      </Button>

      <div className="bottom-bar">
        <div>
          <RestBar exercise={exercise} />
          <div className="row row-tight step-buttons">
            {step > 0 && (
              <ButtonLink replace to={paths.workout(id, step - 1)} onClick={restTimer.dismiss}>
                Back
              </ButtonLink>
            )}
            {next ? (
              <ButtonLink
                replace
                className="grow"
                variant={isExerciseDone(exercise) ? 'primary' : undefined}
                to={paths.workout(id, step + 1)}
                onClick={restTimer.dismiss}
              >
                <span className="ellipsis">Next: {next.n}</span>
              </ButtonLink>
            ) : (
              <Button variant="primary" className="grow" onClick={finish}>
                Finish workout
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
