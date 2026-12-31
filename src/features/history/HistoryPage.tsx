import { Link } from 'react-router';
import { paths } from '@/app/paths';
import { PageHeader } from '@/components/PageHeader';
import { useDocs } from '@/data/store';
import { fromDateKey } from '@/domain/dates';
import { pluralize } from '@/domain/format';
import { countSets, finishedSessions } from '@/domain/sessions';
import './history.css';

export function HistoryPage() {
  const sessions = finishedSessions(useDocs());
  return (
    <>
      <PageHeader title="History" back={{ to: paths.week(), label: 'Back to week' }} />
      {sessions.map((session) => (
        <Link className="list-item" key={session.id} to={paths.session(session.id)}>
          <span>
            <span className="history-name">{session.name}</span>
            <br />
            <span className="muted small">
              {fromDateKey(session.date).toLocaleDateString('en-US', {
                weekday: 'long',
                month: 'short',
                day: 'numeric',
              })}
            </span>
          </span>
          <span className="muted small">{pluralize(countSets(session), 'set')}</span>
        </Link>
      ))}
      {!sessions.length && <p className="muted">No finished workouts yet.</p>}
    </>
  );
}
