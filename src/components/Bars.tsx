import './bars.css';

const BAR_HEIGHT = 130;

export interface Bar {
  key: string;
  label: string;
  value: number;
  /** What to write above the bar. */
  text: string;
}

/** A small bar chart with a number on every bar. The last bar is the current one. */
export function Bars({ bars, minScale }: { bars: Bar[]; minScale: number }) {
  // The smallest scale keeps one short bar from filling the chart.
  const max = Math.max(minScale, ...bars.map((bar) => bar.value));
  return (
    <div className="bars">
      {bars.map((bar, index) => (
        <div
          key={bar.key}
          className={`${bar.value ? '' : 'empty'} ${index === bars.length - 1 ? 'current' : ''}`}
        >
          <b>{bar.text}</b>
          <i style={{ height: (bar.value / max) * BAR_HEIGHT }} />
          <span>{bar.label}</span>
        </div>
      ))}
    </div>
  );
}
