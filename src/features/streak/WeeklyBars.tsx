import { Bars } from '@/components/Bars';

export function WeeklyBars({ weeks }: { weeks: { label: string; count: number }[] }) {
  return (
    <section className="card">
      <h2>Days trained each week</h2>
      <Bars
        minScale={4}
        bars={weeks.map(({ label, count }) => ({
          key: label,
          label,
          value: count,
          text: String(count),
        }))}
      />
    </section>
  );
}
