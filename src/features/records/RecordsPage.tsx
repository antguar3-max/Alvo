import { paths } from '@/app/paths';
import { PageHeader } from '@/components/PageHeader';
import { useDocs } from '@/data/store';
import { exerciseRecords } from '@/domain/records';
import { RecordRow } from './RecordRow';
import './records.css';

export function RecordsPage() {
  const records = exerciseRecords(useDocs());
  return (
    <>
      <PageHeader title="Personal records" back={{ to: paths.profile, label: 'Back to profile' }} />
      {records.length ? (
        <>
          <p className="muted records-note">
            Your best set for each exercise, newest first. Tap one for its graph.
          </p>
          <section className="card">
            {records.map((record) => (
              <RecordRow key={record.id} record={record} />
            ))}
          </section>
        </>
      ) : (
        <p className="muted">Finish a workout and your best sets show up here.</p>
      )}
    </>
  );
}
