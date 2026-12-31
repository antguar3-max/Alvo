import type { ReactNode } from 'react';
import { paths } from '@/app/paths';
import { useToday } from '@/app/useToday';
import { Button, ButtonLink } from '@/components/Button';
import { useDocs } from '@/data/store';
import { DAY_NAMES, dayIndexOf, toDateKey } from '@/domain/dates';
import { formatTarget, pluralize } from '@/domain/format';
import { getPlan } from '@/domain/plan';
import { activeSession, countSets, countTickedSets, finishedSessions } from '@/domain/sessions';
import { resumePath } from '@/features/workout/resumePath';
import { useStartWorkout } from '@/features/workout/useStartWorkout';

const PREVIEW_COUNT = 4;

function Frame({ label, title, children }: { label: string; title: string; children: ReactNode }) {
  return (
    <section className="today">
      <span>{label}</span>
      <h2>{title}</h2>
      {children}
    </section>
  );
}

/** The one thing to do next: resume, review, start, or plan today's workout. */
export function TodayCard() {
  const docs = useDocs();
  const today = useToday();
  const startWorkout = useStartWorkout();
  const day = dayIndexOf(today);
  const plan = getPlan(docs, day);

  const active = activeSession(docs);
  if (active) {
    return (
      <Frame label="In progress" title={active.name}>
        <p>
          {countTickedSets(active)} of {pluralize(countSets(active), 'set')} done
        </p>
        <div className="row">
          <ButtonLink variant="primary" to={resumePath(active)}>
            Resume workout
          </ButtonLink>
        </div>
      </Frame>
    );
  }

  const finished = finishedSessions(docs).find((s) => s.date === toDateKey(today));
  if (finished) {
    return (
      <Frame label="Today, done" title={finished.name}>
        <p>{pluralize(countSets(finished), 'set')} logged</p>
        <div className="row">
          <ButtonLink variant="primary" to={paths.session(finished.id)}>
            See results
          </ButtonLink>
        </div>
      </Frame>
    );
  }

  if (!plan.ex.length) {
    return (
      <Frame label="Today" title="Rest day">
        <p>No workout planned.</p>
        <div className="row">
          <ButtonLink variant="primary" to={paths.editDay(day)}>
            Create workout
          </ButtonLink>
        </div>
      </Frame>
    );
  }

  const hidden = plan.ex.length - PREVIEW_COUNT;
  const sets = plan.ex.reduce((total, e) => total + e.sets, 0);
  return (
    <Frame label="Today's workout" title={plan.name || DAY_NAMES[day]}>
      {plan.ex.slice(0, PREVIEW_COUNT).map((e) => (
        <div className="pair" key={e.id}>
          <span>{e.n}</span>
          <b>{formatTarget(e.k, e)}</b>
        </div>
      ))}
      <p className="today-total">
        {hidden > 0 && `${hidden} more, `}
        {pluralize(sets, 'set')} total
      </p>
      <div className="row">
        <Button variant="primary" onClick={() => startWorkout(day)}>
          Start workout
        </Button>
        <ButtonLink to={paths.week(day)}>View</ButtonLink>
      </div>
    </Frame>
  );
}
