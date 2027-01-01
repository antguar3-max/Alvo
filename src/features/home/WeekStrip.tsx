import { Link } from 'react-router';
import { paths } from '@/app/paths';
import { useToday } from '@/app/useToday';
import { Icon } from '@/components/Icon';
import { useDocs } from '@/data/store';
import { dateInWeek, DAY_NAMES, dayIndexOf, WEEK_ORDER } from '@/domain/dates';
import { isPlanned } from '@/domain/plan';
import { isRestLogged } from '@/domain/restDays';
import { finishedThisWeek } from '@/domain/sessions';

export function WeekStrip() {
  const docs = useDocs();
  const today = useToday();
  const days = WEEK_ORDER.map((day) => ({
    day,
    status: finishedThisWeek(docs, day, today)
      ? ('done' as const)
      : isRestLogged(docs, dateInWeek(day, today))
        ? ('rested' as const)
        : isPlanned(docs, day)
          ? ('planned' as const)
          : ('rest' as const),
  }));
  const done = days.filter((d) => d.status === 'done').length;
  const total = days.filter((d) => d.status === 'done' || d.status === 'planned').length;

  return (
    <section className="card section">
      <div className="row row-spread">
        <h2>This week</h2>
        <span className="muted">{total ? `${done} of ${total} done` : 'Nothing planned'}</span>
      </div>
      <div className="week-strip">
        {days.map(({ day, status }) => (
          <Link
            key={day}
            to={paths.week(day)}
            className={`${status} ${day === dayIndexOf(today) ? 'today-letter' : ''}`}
            aria-label={`${DAY_NAMES[day]}, ${status}`}
          >
            <i>{(status === 'done' || status === 'rested') && <Icon name="tick" size={20} />}</i>
            {DAY_NAMES[day].charAt(0)}
          </Link>
        ))}
      </div>
    </section>
  );
}
