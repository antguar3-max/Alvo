import { formatShortDate } from '@/domain/dates';
import { formatSet } from '@/domain/format';
import type { LastPerformance } from '@/domain/sessions';
import type { ExerciseKind } from '@/domain/types';

export function LastTime({ kind, last }: { kind: ExerciseKind; last?: LastPerformance }) {
  return (
    <section className="card">
      <div className="row row-spread">
        <h2>Last time</h2>
        {last && <span className="muted">{formatShortDate(last.date)}</span>}
      </div>
      {last ? (
        <div className="last-sets">
          {last.sets.map((set, index) => (
            <div key={index}>
              <span className="muted small">Set {index + 1}</span>
              <b>{formatSet(kind, set)}</b>
            </div>
          ))}
        </div>
      ) : (
        <p className="muted first-time">
          First time logging this one. Today sets the number to beat.
        </p>
      )}
    </section>
  );
}
