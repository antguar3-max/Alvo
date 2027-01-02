import { Link } from 'react-router';
import { paths } from '@/app/paths';
import { useToday } from '@/app/useToday';
import { useDocs } from '@/data/store';
import { addDays, DAY_NAMES, dayIndexOf, formatShortDate, toDateKey } from '@/domain/dates';
import { getPlan, isPlanned } from '@/domain/plan';
import { quoteOfTheDay } from '@/domain/quotes';
import { finishedSessions } from '@/domain/sessions';
import './home.css';
import { MusclesCard } from './MusclesCard';
import { RingsCard } from './RingsCard';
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
      <p className="quote">{quoteOfTheDay(today)}</p>
      <TodayCard />
      <RingsCard />
      <MusclesCard />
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
