import { Button } from '@/components/Button';
import { store, useDocs } from '@/data/store';
import { formatClock } from '@/domain/format';
import { restSeconds, withRestSeconds } from '@/domain/rest';
import type { SessionExercise } from '@/domain/types';
import { restTimer, useRestTimer } from './restTimer';

const LABELS = { idle: 'Rest timer', running: 'Resting', over: 'Rest is over. Go.' };

export function RestBar({ exercise }: { exercise: SessionExercise }) {
  const docs = useDocs();
  const rest = useRestTimer();
  const length = restSeconds(docs, exercise);
  const running = rest.status === 'running';

  /** Changes the rest under way, and remembers the new length for this exercise. */
  function adjust(seconds: number) {
    store.put('settings', withRestSeconds(docs, exercise.id, length + seconds));
    restTimer.adjust(seconds);
  }

  return (
    <>
      <div className="rest-progress">
        <i style={{ width: running ? `${(rest.left / rest.duration) * 100}%` : 0 }} />
      </div>
      <div className="row row-tight row-spread rest-bar">
        <span>
          <span className="muted small" role="status">
            {LABELS[rest.status]}
          </span>
          <b>{formatClock(running ? rest.left : length)}</b>
        </span>
        <div className="row row-tight">
          <Button aria-label="15 seconds less" onClick={() => adjust(-15)}>
            −15
          </Button>
          <Button aria-label="15 seconds more" onClick={() => adjust(15)}>
            +15
          </Button>
          {running ? (
            <Button onClick={() => restTimer.stop()}>Skip</Button>
          ) : (
            <Button onClick={() => restTimer.start(length)}>Start</Button>
          )}
        </div>
      </div>
    </>
  );
}
