import { Link } from 'react-router';
import { paths } from '@/app/paths';
import { formatShortDate } from '@/domain/dates';
import { formatSet } from '@/domain/format';
import type { ExerciseRecord } from '@/domain/records';

export function RecordRow({ record }: { record: ExerciseRecord }) {
  return (
    <Link className="record-row" to={paths.record(record.id)}>
      <span>
        {record.n}
        <span className="muted small">
          {formatShortDate(record.date)}
          {!record.beaten && ', first time'}
        </span>
      </span>
      <b>{formatSet(record.k, record.best)}</b>
    </Link>
  );
}
