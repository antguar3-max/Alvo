import { paths } from '@/app/paths';
import { useToday } from '@/app/useToday';
import { Button, ButtonLink } from '@/components/Button';
import { Icon } from '@/components/Icon';
import { useDocs } from '@/data/store';
import { DAY_NAMES, dayIndexOf } from '@/domain/dates';
import { formatTarget, pluralize } from '@/domain/format';
import { getPlan } from '@/domain/plan';
import { finishedThisWeek } from '@/domain/sessions';
import type { DayIndex } from '@/domain/types';
import { useStartWorkout } from '@/features/workout/useStartWorkout';
import { useRestDay } from './useRestDay';

interface Props {
  day: DayIndex;
  open: boolean;
  onToggle: () => void;
}

export function DayCard({ day, open, onToggle }: Props) {
  const docs = useDocs();
  const now = useToday();
  const startWorkout = useStartWorkout();
  const plan = getPlan(docs, day);
  const finished = finishedThisWeek(docs, day, now);
  const rest = useRestDay(day);
  const done = finished || rest.logged;
  const isToday = day === dayIndexOf(now);
  const isEmpty = !plan.ex.length;
  const title = plan.name || (rest.chosen ? 'Rest day' : isEmpty ? 'No workout' : '');
  const dayName = DAY_NAMES[day];

  const label =
    (isToday ? 'Today, ' : '') +
    `${dayName}, ${title.toLowerCase() || 'workout'}` +
    (done ? ', done' : '');
  const className = ['day', isEmpty && !plan.name && 'day-rest', isToday && 'day-today']
    .filter(Boolean)
    .join(' ');

  return (
    <section className={className}>
      <button
        type="button"
        className="day-heading"
        aria-expanded={open}
        aria-label={label}
        onClick={onToggle}
      >
        <span className="day-letter">{dayName.charAt(0)}</span>
        <span className="day-name">{title || dayName}</span>
        <span className="muted small">
          {done ? (
            <span className="day-done">
              <Icon name="tick" size={20} />
            </span>
          ) : (
            !isEmpty && pluralize(plan.ex.length, 'exercise')
          )}
        </span>
      </button>
      {open && (
        <div className="day-body">
          {isEmpty && (
            <p className="muted">
              {rest.logged
                ? 'Logged. It counts toward your streak.'
                : rest.chosen
                  ? 'Log it on the day to add to your streak.'
                  : 'Plan a workout, or make it a rest day.'}
            </p>
          )}
          {plan.ex.map((e) => (
            <div className="pair" key={e.id}>
              <span>{e.n}</span>
              <b>{formatTarget(e.k, e)}</b>
            </div>
          ))}
          <div className="row">
            {rest.canLog && (
              <Button variant="primary" onClick={() => rest.log(true)}>
                Log rest day
              </Button>
            )}
            {rest.logged && <Button onClick={() => rest.log(false)}>Undo</Button>}
            {isEmpty && !rest.chosen && (
              <Button onClick={() => rest.choose()}>Make it a rest day</Button>
            )}
            {isEmpty ? (
              <ButtonLink variant={rest.chosen ? undefined : 'primary'} to={paths.editDay(day)}>
                Create workout
              </ButtonLink>
            ) : (
              <>
                <Button
                  variant={isToday && !finished ? 'primary' : undefined}
                  onClick={() => startWorkout(day)}
                >
                  {finished ? 'Start again' : 'Start workout'}
                </Button>
                <ButtonLink to={paths.editDay(day)}>Edit</ButtonLink>
              </>
            )}
            {finished && (
              <ButtonLink variant="ghost" to={paths.session(finished.id)}>
                See results
              </ButtonLink>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
