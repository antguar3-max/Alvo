import { Link } from 'react-router';
import { paths } from '@/app/paths';
import { useToday } from '@/app/useToday';
import { useDocs } from '@/data/store';
import { toDateKey } from '@/domain/dates';
import { formatNumber } from '@/domain/format';
import { dailyRings, type RingId } from '@/domain/rings';

const SIZE = 172;
const STROKE = 14;
const GAP = 4;

const RINGS: Record<RingId, { label: string; unit: string; to: string }> = {
  calories: { label: 'Calories', unit: '', to: paths.fuel() },
  protein: { label: 'Protein', unit: ' g', to: paths.fuel() },
  water: { label: 'Water', unit: ' oz', to: paths.fuel() },
  sleep: { label: 'Sleep', unit: ' h', to: paths.mind('sleep') },
};

/** Hours of sleep keep a decimal, since half an hour matters there. */
const format = (id: RingId, n: number) =>
  (id === 'sleep' ? String(Math.round(n * 10) / 10) : formatNumber(n)) + RINGS[id].unit;

/** Today's food, water and sleep. Each one opens the page where it is logged. */
export function RingsCard() {
  const rings = dailyRings(useDocs(), toDateKey(useToday()));
  return (
    <section className="card rings">
      <Link to={paths.fuel()} aria-label="Open Fuel">
        <svg viewBox={`0 0 ${SIZE} ${SIZE}`} aria-hidden="true">
          <defs>
            {rings.map(({ id }) => (
              <linearGradient key={id} id={`ring-${id}`} x1="0" y1="0" x2="1" y2="1">
                <stop className={`ring-${id}-light`} />
                <stop className={`ring-${id}-dark`} offset="1" />
              </linearGradient>
            ))}
          </defs>
          {rings.map(({ id, progress }, index) => {
            const circle = {
              cx: SIZE / 2,
              cy: SIZE / 2,
              r: SIZE / 2 - STROKE / 2 - 1 - index * (STROKE + GAP),
            };
            return (
              <g key={id}>
                <circle className="ring-track" strokeWidth={STROKE} {...circle} />
                {progress > 0 && (
                  <circle
                    className="ring-fill"
                    stroke={`url(#ring-${id})`}
                    strokeWidth={STROKE}
                    pathLength={100}
                    strokeDasharray={`${progress * 100} 100`}
                    transform={`rotate(-90 ${SIZE / 2} ${SIZE / 2})`}
                    {...circle}
                  />
                )}
              </g>
            );
          })}
        </svg>
      </Link>
      <div>
        {rings.map(({ id, value, goal }) => {
          const { label, to } = RINGS[id];
          const amount = value === null ? 'Not logged' : format(id, value);
          return (
            <Link
              key={id}
              to={to}
              aria-label={`${label}: ${amount}${goal ? `, goal ${format(id, goal)}` : ''}`}
            >
              <i className={`ring-dot-${id}`} />
              <span>
                <b>{value === null ? '–' : amount}</b>
                <span className="muted small">{label}</span>
              </span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
