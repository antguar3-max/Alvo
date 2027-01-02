import { paths } from '@/app/paths';
import { useToday } from '@/app/useToday';
import { BodyFigure } from '@/components/BodyFigure';
import { PageHeader } from '@/components/PageHeader';
import { useDocs } from '@/data/store';
import { pluralize } from '@/domain/format';
import { setsThisWeek, workLevel } from '@/domain/muscles';
import { CATEGORIES } from '@/domain/types';
import './home.css';

/** Sets that fill a bar, where the brightest red starts. */
const FULL_BAR = 12;

export function MusclesPage() {
  const sets = setsThisWeek(useDocs(), useToday());
  const muscles = CATEGORIES.filter((c) => c !== 'Cardio' && c !== 'Full body')
    .map((muscle) => ({ muscle, count: sets[muscle] ?? 0 }))
    .sort((a, b) => b.count - a.count);
  return (
    <>
      <PageHeader title="Muscles this week" back={{ to: paths.home, label: 'Back to home' }} />
      <section className="card">
        <div className="body-pair">
          <BodyFigure side="front" sets={sets} />
          <BodyFigure side="back" sets={sets} />
        </div>
      </section>
      <section className="card muscle-sets">
        {muscles.map(({ muscle, count }) => (
          <div key={muscle}>
            <div className="pair">
              <span>{muscle}</span>
              <b className={count ? '' : 'muted'}>{count ? pluralize(count, 'set') : 'None yet'}</b>
            </div>
            <div className="muscle-bar">
              <i
                className={`level-${workLevel(count)}`}
                style={{ width: `${Math.min(1, count / FULL_BAR) * 100}%` }}
              />
            </div>
          </div>
        ))}
      </section>
      <p className="muted small">
        Sets since Sunday. Muscles get brighter at 6 sets and again at 12.
      </p>
    </>
  );
}
