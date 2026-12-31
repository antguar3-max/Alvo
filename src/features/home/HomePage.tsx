import { Link } from 'react-router';
import { paths } from '@/app/paths';
import { useToday } from '@/app/useToday';
import { useDocs } from '@/data/store';
import { addDays, DAY_NAMES, dayIndexOf, formatShortDate, toDateKey } from '@/domain/dates';
import { getPlan, isPlanned } from '@/domain/plan';
import { finishedSessions } from '@/domain/sessions';
import './home.css';
import { MusclesWorked } from './MusclesWorked';
import { TodayCard } from './TodayCard';
import { WeekStrip } from './WeekStrip';

export function HomePage() {
  const docs = useDocs();
  const today = useToday();
  const last = finishedSessions(docs)[0];
  const next = [1, 2, 3, 4, 5, 6]
    .map((daysAway) => ({ daysAway, day: dayIndexOf(addDays(today, daysAway)) }))
    .find(({ day }) => isPlanned(docs, day));

  return (
    <>
      <header className="page-header">
        <p className="muted">{today.toLocaleDateString('en-US', { weekday: 'long' })}</p>
        <h1>{today.toLocaleDateString('en-US', { month: 'long', day: 'numeric' })}</h1>
      </header>
      <TodayCard />
      <MusclesWorked />
      <WeekStrip />
      {(next || last) && (
        <section className="section">
          {next && (
            <Link className="list-item" to={paths.week(next.day)}>
              <span>
                <span className="muted small">Next up</span>
                <br />
                {getPlan(docs, next.day).name || 'Workout'}
              </span>
              <span className="muted">
                {next.daysAway === 1 ? 'Tomorrow' : DAY_NAMES[next.day]}
              </span>
            </Link>
          )}
          {last && (
            <Link className="list-item" to={paths.session(last.id)}>
              <span>
                <span className="muted small">Last workout</span>
                <br />
                {last.name}
              </span>
              <span className="muted">
                {last.date === toDateKey(today) ? 'Today' : formatShortDate(last.date)}
              </span>
            </Link>
          )}
        </section>
      )}
    </>
  );
}
