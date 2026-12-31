import { paths } from '@/app/paths';
import { isExerciseDone } from '@/domain/sessions';
import type { Session } from '@/domain/types';

/** Opens a workout at its first unfinished exercise. */
export function resumePath(session: Session): string {
  return paths.workout(
    session.id,
    Math.max(
      0,
      session.ex.findIndex((e) => !isExerciseDone(e)),
    ),
  );
}
