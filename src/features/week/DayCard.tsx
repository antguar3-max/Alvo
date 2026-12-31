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
  const isToday = day === dayIndexOf(now);
  const isRest = !plan.ex.length;
  const dayName = DAY_NAMES[day];

  const label =
    (isToday ? 'Today, ' : '') +
    `${dayName}, ${plan.name || (isRest ? 'rest' : 'workout')}` +
    (finished ? ', done' : '');
  const className = ['day', isRest && !plan.name && 'day-rest', isToday && 'day-today']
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
        <span className="day-name">{plan.name || (isRest ? 'Rest' : dayName)}</span>
        <span className="muted small">
          {finished ? (
            <span className="day-done">
              <Icon name="tick" size={20} />
            </span>
          ) : (
            !isRest && pluralize(plan.ex.length, 'exercise')
          )}
        </span>
      </button>
      {open && (
        <div className="day-body">
          {isRest && <p className="muted">Nothing planned.</p>}
          {plan.ex.map((e) => (
            <div className="pair" key={e.id}>
              <span>{e.n}</span>
              <b>{formatTarget(e.k, e)}</b>
            </div>
          ))}
          <div className="row">
            {isRest ? (
              <ButtonLink variant="primary" to={paths.editDay(day)}>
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
