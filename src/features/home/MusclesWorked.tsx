import { useToday } from '@/app/useToday';
import { useDocs } from '@/data/store';
import { pluralize } from '@/domain/format';
import { setsThisWeek, workLevel } from '@/domain/muscles';
import { CATEGORIES } from '@/domain/types';
import { BodyFigure } from './BodyFigure';
import { BACK, FRONT } from './bodyPaths';

export function MusclesWorked() {
  const sets = setsThisWeek(useDocs(), useToday());
  const worked = CATEGORIES.filter((c) => c !== 'Cardio' && sets[c]).sort(
    (a, b) => (sets[b] ?? 0) - (sets[a] ?? 0),
  );
  return (
    <section className="card section">
      <h2>Muscles worked this week</h2>
      <div className="body-map">
        <BodyFigure shapes={FRONT} sets={sets} />
        <BodyFigure shapes={BACK} sets={sets} />
      </div>
      {worked.length ? (
        <div className="muscle-key">
          {worked.map((muscle) => (
            <span key={muscle}>
              <i className={`level-${workLevel(sets[muscle])}`} />
              {muscle} <span className="muted">{pluralize(sets[muscle] ?? 0, 'set')}</span>
            </span>
          ))}
        </div>
      ) : (
        <p className="muted">Muscles turn red as you log sets.</p>
      )}
    </section>
  );
}
