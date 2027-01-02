import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { paths } from '@/app/paths';
import { useToday } from '@/app/useToday';
import { BodyFigure } from '@/components/BodyFigure';
import { Button, ButtonLink } from '@/components/Button';
import { useDocs } from '@/data/store';
import { DAY_NAMES, dayIndexOf, toDateKey } from '@/domain/dates';
import { pluralize } from '@/domain/format';
import { workoutFocus } from '@/domain/muscles';
import { getPlan } from '@/domain/plan';
import { activeSession, countSets, countTickedSets, finishedSessions } from '@/domain/sessions';
import { useRestDay } from '@/features/week/useRestDay';
import { resumePath } from '@/features/workout/resumePath';
import { useStartWorkout } from '@/features/workout/useStartWorkout';

/** Enough sets for the middle red, so the card stays calmer than the week's muscle map. */
const LIT_SETS = 6;
/** Longer names get a smaller size. */
const SHORT_TITLE = 9;

interface FrameProps {
  label: string;
  title: string;
  /** Where tapping the card goes. */
  to: string;
  /** Lights up the muscles these train. */
  exercises?: { id: string }[];
  children: ReactNode;
}

function Frame({ label, title, to, exercises = [], children }: FrameProps) {
  const { muscles, side, crop } = workoutFocus(useDocs(), exercises);
  const lit = Object.fromEntries(muscles.map((muscle) => [muscle, LIT_SETS]));
  return (
    <section className="today">
      <BodyFigure side={side} crop={crop} sets={lit} />
      <span>{label}</span>
      <h1 className={title.length > SHORT_TITLE ? 'long' : ''}>
        <Link to={to}>{title}</Link>
      </h1>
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
  const rest = useRestDay(day);

  const active = activeSession(docs);
  if (active) {
    return (
      <Frame label="In progress" title={active.name} to={resumePath(active)} exercises={active.ex}>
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
      <Frame
        label="Today, done"
        title={finished.name}
        to={paths.session(finished.id)}
        exercises={finished.ex}
      >
        <p>{pluralize(countSets(finished), 'set')} logged</p>
        <div className="row">
          <ButtonLink variant="primary" to={paths.session(finished.id)}>
            See results
          </ButtonLink>
        </div>
      </Frame>
    );
  }

  if (rest.logged) {
    return (
      <Frame label="Today, done" title="Rest day" to={paths.week(day)}>
        <p>Logged. It counts toward your streak.</p>
        <div className="row">
          <Button onClick={() => rest.log(false)}>Undo</Button>
        </div>
      </Frame>
    );
  }

  if (!plan.ex.length && rest.chosen) {
    return (
      <Frame label="Today" title="Rest day" to={paths.week(day)}>
        <p>Log it to add to your streak.</p>
        <div className="row">
          <Button variant="primary" onClick={() => rest.log(true)}>
            Log rest day
          </Button>
        </div>
      </Frame>
    );
  }

  if (!plan.ex.length) {
    return (
      <Frame label="Today" title="No workout" to={paths.week(day)}>
        <p>Plan one, or make it a rest day.</p>
        <div className="row">
          <Button onClick={() => rest.choose()}>Make it a rest day</Button>
          <ButtonLink variant="primary" to={paths.editDay(day)}>
            Create workout
          </ButtonLink>
        </div>
      </Frame>
    );
  }

  const sets = plan.ex.reduce((total, e) => total + e.sets, 0);
  return (
    <Frame
      label="Today's workout"
      title={plan.name || DAY_NAMES[day]}
      to={paths.week(day)}
      exercises={plan.ex}
    >
      <p>
        {pluralize(plan.ex.length, 'exercise')}, {pluralize(sets, 'set')}
      </p>
      <div className="row">
        <Button variant="primary" onClick={() => startWorkout(day)}>
          Start workout
        </Button>
      </div>
    </Frame>
  );
}
