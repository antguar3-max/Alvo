import { useState } from 'react';
import { Button } from '@/components/Button';
import { useDocs } from '@/data/store';
import { coachExercise, muscleStatus, suggestDay, type MuscleStatus } from '@/domain/coach/volume';
import { DAY_NAMES, WEEK_ORDER } from '@/domain/dates';
import { addExercise, getPlan } from '@/domain/plan';
import type { CoachDoc, DayIndex, LibraryExercise } from '@/domain/types';
import { savePlan } from '@/features/planner/usePlanEditor';

function Suggestions({ status, answers }: { status: MuscleStatus; answers: CoachDoc }) {
  const docs = useDocs();
  const [picked, setPicked] = useState<DayIndex>();
  const day = picked ?? suggestDay(docs, status.muscle, answers);

  const add = (exercise: LibraryExercise) =>
    savePlan(day, (plan) => addExercise(plan, coachExercise(exercise, answers)));

  return (
    <div className="suggestions">
      <label>
        Add to
        <select value={day} onChange={(event) => setPicked(Number(event.target.value) as DayIndex)}>
          {WEEK_ORDER.map((d) => (
            <option key={d} value={d}>
              {DAY_NAMES[d]}
              {getPlan(docs, d).name && `, ${getPlan(docs, d).name}`}
            </option>
          ))}
        </select>
      </label>
      {status.suggestions.map((exercise) => (
        <div className="suggestion" key={exercise.id}>
          <span>
            {exercise.name}
            <br />
            <span className="muted small">2 sets, {exercise.equipment.toLowerCase()}</span>
          </span>
          <Button aria-label={`Add ${exercise.name}`} onClick={() => add(exercise)}>
            Add
          </Button>
        </div>
      ))}
    </div>
  );
}

/** Planned sets per muscle against the coach's target, from the user's own weekly plan. */
export function MuscleTargets({ answers }: { answers: CoachDoc }) {
  const docs = useDocs();
  const [open, setOpen] = useState<string>();

  return (
    <section className="card section">
      <h2>Weekly sets in your plan</h2>
      <p className="muted small muscle-note">
        Counts what you planned, with half a set for helping muscles. Targets are starting points,
        so build up over a few weeks.
      </p>
      {muscleStatus(docs, answers).map((status) => {
        const { muscle, planned, target, suggestions } = status;
        const isOpen = open === muscle;
        const content = (
          <>
            <span className="muscle-line">
              <span>{muscle}</span>
              <span className="muted">
                {planned} of {target}
              </span>
            </span>
            <span className="muscle-bar">
              <i style={{ width: `${Math.min(100, (planned / target) * 100)}%` }} />
            </span>
          </>
        );
        return (
          <div key={muscle}>
            {suggestions.length ? (
              <button
                type="button"
                className="muscle-row"
                aria-expanded={isOpen}
                onClick={() => setOpen(isOpen ? undefined : muscle)}
              >
                {content}
              </button>
            ) : (
              <div className="muscle-row">{content}</div>
            )}
            {isOpen && suggestions.length > 0 && <Suggestions status={status} answers={answers} />}
          </div>
        );
      })}
      <p className="muted small">Tap a muscle that needs more to see exercises for it.</p>
    </section>
  );
}
