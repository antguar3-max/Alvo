import { Link } from 'react-router';
import { paths } from '@/app/paths';
import { isExerciseDone } from '@/domain/sessions';
import type { SessionExercise } from '@/domain/types';
import { restTimer } from './restTimer';

interface Props {
  sessionId: string;
  exercises: SessionExercise[];
  step: number;
}

/** One segment per exercise: red when done, white when current. Tap to jump. */
export function StepBar({ sessionId, exercises, step }: Props) {
  return (
    <div className="step-bar">
      {exercises.map((exercise, index) => {
        const done = isExerciseDone(exercise);
        return (
          <Link
            key={exercise.id}
            replace
            to={paths.workout(sessionId, index)}
            className={done ? 'done' : ''}
            aria-label={exercise.n + (done ? ', done' : '')}
            aria-current={index === step ? 'step' : undefined}
            onClick={restTimer.dismiss}
          >
            <i />
          </Link>
        );
      })}
    </div>
  );
}
