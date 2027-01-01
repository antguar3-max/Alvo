import { useState } from 'react';
import { Link } from 'react-router';
import { paths } from '@/app/paths';
import { useToday } from '@/app/useToday';
import { Button } from '@/components/Button';
import { Icon } from '@/components/Icon';
import { useDocs } from '@/data/store';
import { DAY_NAMES, dayIndexOf, toDateKey, WEEK_ORDER } from '@/domain/dates';
import { isPlanned } from '@/domain/plan';
import { loggedRestDates } from '@/domain/restDays';
import { finishedSessions } from '@/domain/sessions';

export function MonthCalendar({ missed }: { missed: Set<string> }) {
  const docs = useDocs();
  const today = useToday();
  /** 0 is this month, -1 the month before. */
  const [offset, setOffset] = useState(0);

  const todayKey = toDateKey(today);
  const first = new Date(today.getFullYear(), today.getMonth() + offset, 1);
  const length = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
  // Newest first, so the last write per date is that day's first workout.
  const sessionByDate = new Map(finishedSessions(docs).map((s) => [s.date, s.id]));

  const rested = new Set(loggedRestDates(docs));

  const cells = Array.from({ length }, (_, i) => {
    const date = new Date(first.getFullYear(), first.getMonth(), i + 1);
    const key = toDateKey(date);
    const sessionId = sessionByDate.get(key);
    const todayClass = key === todayKey ? 'cal-today' : '';
    if (sessionId) {
      const label = date.toLocaleDateString('en-US', { month: 'long', day: 'numeric' });
      return (
        <Link
          key={key}
          to={paths.session(sessionId)}
          className={`cal-trained ${todayClass}`}
          aria-label={`${label}, trained`}
        >
          {i + 1}
        </Link>
      );
    }
    const planned = key >= todayKey && isPlanned(docs, dayIndexOf(date));
    const status = rested.has(key)
      ? 'cal-rested'
      : missed.has(key)
        ? 'cal-missed'
        : planned
          ? 'cal-planned'
          : '';
    return (
      <span key={key} className={`${status} ${todayClass}`}>
        {i + 1}
      </span>
    );
  });

  return (
    <section className="card">
      <div className="row row-tight row-spread">
        <h2>{first.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</h2>
        <div className="row row-tight">
          <Button aria-label="Previous month" onClick={() => setOffset(offset - 1)}>
            <Icon name="previous" size={20} />
          </Button>
          <Button
            aria-label="Next month"
            disabled={offset === 0}
            onClick={() => setOffset(offset + 1)}
          >
            <Icon name="next" size={20} />
          </Button>
        </div>
      </div>
      <div className="calendar">
        {WEEK_ORDER.map((day) => (
          <span className="cal-head" key={`head-${day}`}>
            {DAY_NAMES[day].charAt(0)}
          </span>
        ))}
        {Array.from({ length: first.getDay() }, (_, i) => (
          <span key={`blank-${i}`} />
        ))}
        {cells}
      </div>
      <div className="calendar-key">
        <span>
          <i className="cal-trained" />
          Trained
        </span>
        <span>
          <i className="cal-rested" />
          Rested
        </span>
        <span>
          <i className="cal-missed" />
          Missed
        </span>
        <span>
          <i className="cal-planned" />
          Planned
        </span>
      </div>
    </section>
  );
}
