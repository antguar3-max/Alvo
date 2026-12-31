import { useDocs } from '@/data/store';
import { formatShortDate } from '@/domain/dates';
import { formatNumber } from '@/domain/format';
import { allTimeStats } from '@/domain/profile';

export function AllTimeStats() {
  const stats = allTimeStats(useDocs());
  const items = [
    { label: 'Workouts', value: String(stats.workouts) },
    { label: 'Sets', value: formatNumber(stats.sets) },
    { label: 'Pounds lifted', value: formatNumber(stats.pounds) },
    { label: 'First workout', value: stats.firstDate ? formatShortDate(stats.firstDate) : '–' },
  ];
  return (
    <section className="card all-time">
      <h2>All time</h2>
      {items.map(({ label, value }) => (
        <div key={label}>
          <b>{value}</b>
          <span className="muted">{label}</span>
        </div>
      ))}
    </section>
  );
}
