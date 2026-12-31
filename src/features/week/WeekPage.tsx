import { useSearchParams } from 'react-router';
import { parseDay, paths } from '@/app/paths';
import { useToday } from '@/app/useToday';
import { ButtonLink } from '@/components/Button';
import { useDocs } from '@/data/store';
import { DAY_NAMES, dayIndexOf, WEEK_ORDER } from '@/domain/dates';
import type { DayIndex } from '@/domain/types';
import { activeSession, finishedSessions } from '@/domain/sessions';
import { resumePath } from '@/features/workout/resumePath';
import { DayCard } from './DayCard';
import './week.css';

export function WeekPage() {
  const docs = useDocs();
  const today = dayIndexOf(useToday());
  // The open day is in the address, so going back to this screen finds it still open.
  const [params, setParams] = useSearchParams();
  const requested = params.get('day');
  const open = requested === 'none' ? undefined : (parseDay(requested) ?? today);
  const active = activeSession(docs);

  function toggle(day: DayIndex) {
    setParams({ day: day === open ? 'none' : DAY_NAMES[day].toLowerCase() }, { replace: true });
  }

  return (
    <>
      <header className="page-header row row-spread">
        <h1>Training week</h1>
        {finishedSessions(docs).length > 0 && <ButtonLink to={paths.history}>History</ButtonLink>}
      </header>
      {active && (
        <div className="notice row row-spread">
          <span>{active.name} is in progress</span>
          <ButtonLink variant="primary" to={resumePath(active)}>
            Resume
          </ButtonLink>
        </div>
      )}
      {WEEK_ORDER.map((day) => (
        <DayCard key={day} day={day} open={day === open} onToggle={() => toggle(day)} />
      ))}
    </>
  );
}
