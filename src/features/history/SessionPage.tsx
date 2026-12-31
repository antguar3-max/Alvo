import { Navigate, useParams } from 'react-router';
import { paths } from '@/app/paths';
import { Button, ButtonLink } from '@/components/Button';
import { useConfirm } from '@/components/confirm';
import { PageHeader } from '@/components/PageHeader';
import { store, useDocs } from '@/data/store';
import { formatShortDate } from '@/domain/dates';
import { formatNumber, formatSet } from '@/domain/format';
import { getSession, lastPerformance, volume } from '@/domain/sessions';
import type { ExerciseKind, LoggedSet } from '@/domain/types';
import './history.css';

const SetLines = ({ kind, sets }: { kind: ExerciseKind; sets: LoggedSet[] }) => (
  <b>
    {sets.map((set, index) => (
      <span className="set-line" key={index}>
        {formatSet(kind, set)}
      </span>
    ))}
  </b>
);

/** Results of one finished workout, next to the time before. */
export function SessionPage() {
  const { id } = useParams();
  const docs = useDocs();
  const confirm = useConfirm();
  const session = getSession(docs, id);
  if (!session || session.end === null) return <Navigate to={paths.history} replace />;

  const minutes = Math.max(1, Math.round((session.end - session.start) / 60_000));
  const pounds = volume(session);

  async function remove(sessionId: string) {
    const agreed = await confirm({
      title: 'Delete this workout?',
      body: 'It will no longer show as your previous stats.',
      confirmLabel: 'Delete',
    });
    if (agreed) store.put(sessionId, null);
  }

  return (
    <>
      <PageHeader title={session.name} back={{ to: paths.history, label: 'All workouts' }}>
        <p className="muted">
          {formatShortDate(session.date)}, {minutes} min
          {pounds > 0 && `, ${formatNumber(pounds)} lb lifted`}
        </p>
      </PageHeader>
      {session.ex.map((exercise) => {
        const last = lastPerformance(docs, exercise.id, session.start);
        return (
          <section className="card" key={exercise.id}>
            <h2>{exercise.n}</h2>
            <div className="pair this-workout">
              <span className="muted">This workout</span>
              <SetLines kind={exercise.k} sets={exercise.sets} />
            </div>
            {last && (
              <div className="pair muted">
                <span>{formatShortDate(last.date)}</span>
                <SetLines kind={exercise.k} sets={last.sets} />
              </div>
            )}
          </section>
        );
      })}
      <div className="row">
        <ButtonLink variant="primary" to={paths.week()}>
          Back to week
        </ButtonLink>
        <Button variant="ghost" className="danger" onClick={() => remove(session.id)}>
          Delete
        </Button>
      </div>
    </>
  );
}
