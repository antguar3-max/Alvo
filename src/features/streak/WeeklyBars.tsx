const BAR_HEIGHT = 130;
/** Keeps one-workout weeks from filling the chart. */
const MIN_SCALE = 4;

export function WeeklyBars({ weeks }: { weeks: { label: string; count: number }[] }) {
  const max = Math.max(MIN_SCALE, ...weeks.map((week) => week.count));
  return (
    <section className="card">
      <h2>Days trained each week</h2>
      <div className="weekly-bars">
        {weeks.map((week, index) => (
          <div
            key={week.label}
            className={`${week.count ? '' : 'empty'} ${index === weeks.length - 1 ? 'this-week' : ''}`}
          >
            <b>{week.count}</b>
            <i style={{ height: (week.count / max) * BAR_HEIGHT }} />
            <span>{week.label}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
