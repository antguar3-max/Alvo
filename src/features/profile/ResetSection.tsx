import { useNavigate } from 'react-router';
import { paths } from '@/app/paths';
import { Button } from '@/components/Button';
import { useConfirm } from '@/components/confirm';
import { store, useDocs } from '@/data/store';
import { useSync } from '@/data/sync';
import { fromDateKey } from '@/domain/dates';
import { pluralize } from '@/domain/format';
import { loggedRestDates, restLogChange } from '@/domain/restDays';
import { allSessions } from '@/domain/sessions';
import { restTimer } from '@/features/workout/restTimer';

/** For testing only. Remove this section when the app is finished. */
export function ResetSection() {
  const docs = useDocs();
  const sessions = allSessions(docs);
  const restDates = loggedRestDates(docs).map(fromDateKey);
  const signedIn = useSync().phase !== 'out';
  const confirm = useConfirm();
  const navigate = useNavigate();

  async function reset() {
    const agreed = await confirm({
      title: 'Reset logged workouts?',
      body: `This deletes ${pluralize(sessions.length, 'workout')}, plus your rest days, streak, workout XP, muscle map and last-time numbers${signedIn ? ', on all your devices' : ''}. It can't be undone.`,
      confirmLabel: 'Reset',
    });
    if (!agreed) return;
    restTimer.stop();
    store.putAll({
      ...Object.fromEntries(sessions.map((s) => [s.id, null])),
      ...Object.assign({}, ...restDates.map((date) => restLogChange(date, false))),
    });
    void navigate(paths.home);
  }

  return (
    <section className="card">
      <h2>Testing</h2>
      <p className="muted section-note">
        Clears every workout you've logged. Your weekly plan, exercises and profile stay.
      </p>
      <Button disabled={!sessions.length && !restDates.length} onClick={reset}>
        Reset logged workouts
      </Button>
    </section>
  );
}
