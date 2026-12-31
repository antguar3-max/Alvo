import { useNavigate } from 'react-router';
import { paths } from '@/app/paths';
import { useConfirm } from '@/components/confirm';
import { store } from '@/data/store';
import { getPlan } from '@/domain/plan';
import { activeSession, startSession } from '@/domain/sessions';
import type { DayIndex } from '@/domain/types';
import { restTimer } from './restTimer';
import { resumePath } from './resumePath';

/** Starts a day's workout, or offers the one already in progress. */
export function useStartWorkout() {
  const navigate = useNavigate();
  const confirm = useConfirm();

  return async (day: DayIndex) => {
    const { docs } = store.getState();
    const active = activeSession(docs);
    if (active) {
      const open = await confirm({
        title: `${active.name} is still in progress`,
        body: 'Finish or discard it before starting another workout.',
        confirmLabel: 'Open it',
      });
      if (open) void navigate(resumePath(active));
      return;
    }
    const now = new Date();
    const id = `s-${now.getTime()}`;
    store.put(id, startSession(getPlan(docs, day), now));
    restTimer.stop();
    void navigate(paths.workout(id));
  };
}
