import { Link, Navigate, useParams } from 'react-router';
import { paths } from '@/app/paths';
import { LineChart } from '@/components/LineChart';
import { PageHeader } from '@/components/PageHeader';
import { useDocs } from '@/data/store';
import { formatShortDate } from '@/domain/dates';
import { formatSet } from '@/domain/format';
import { exerciseRecords, strengthTrend } from '@/domain/records';
import './records.css';

/** One exercise's record, graph and every workout it was in. */
export function ExerciseRecordPage() {
  const { id } = useParams();
  const record = exerciseRecords(useDocs()).find((r) => r.id === id);
  if (!record) return <Navigate to={paths.records} replace />;
  const trend = strengthTrend(record);

  return (
    <>
      <PageHeader title={record.n} back={{ to: paths.records, label: 'All PRs' }} />
      <section className="record-hero">
        <span>Personal record</span>
        <b>{formatSet(record.k, record.best)}</b>
        <span>{formatShortDate(record.date)}</span>
      </section>
      <section className="card">
        <h2>{trend.title}</h2>
        {trend.points.length > 1 ? (
          <LineChart
            label={trend.title}
            unit={trend.unit}
            points={trend.points.map(({ date, value, set }) => ({
              date,
              value,
              detail: formatSet(record.k, set),
            }))}
          />
        ) : (
          <p className="records-note">Do this exercise one more time to start your graph.</p>
        )}
        <p className="muted small">{trend.note}</p>
      </section>
      <section className="card">
        <h2>Every workout</h2>
        {[...record.days].reverse().map((day) => (
          <Link className="pair" key={day.sessionId} to={paths.session(day.sessionId)}>
            <span>{formatShortDate(day.date)}</span>
            <b>{day.sets.map((set) => formatSet(record.k, set)).join(', ')}</b>
          </Link>
        ))}
      </section>
    </>
  );
}
