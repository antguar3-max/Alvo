import {
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
} from 'react';
import { formatShortDate, fromDateKey } from '@/domain/dates';
import './line-chart.css';

export interface ChartPoint {
  date: string;
  value: number;
  /** Extra line in the tooltip, such as the set behind the number. */
  detail?: string;
}

const HEIGHT = 200;
const PAD = { top: 26, right: 14, bottom: 26, left: 40 };
/** Past this many, dots crowd the line, so only the last one shows. */
const MAX_DOTS = 20;

/** Three or four round numbers that cover the values. */
function scale(values: number[]) {
  const low = Math.min(...values);
  const high = Math.max(...values);
  const rough = Math.max(high - low, Math.abs(high) * 0.04, 1) / 2;
  const size = 10 ** Math.floor(Math.log10(rough));
  const step = size * ([1, 2, 5, 10].find((n) => n * size >= rough) ?? 10);
  const from = Math.max(0, Math.floor(low / step) * step);
  const count = Math.max(1, Math.ceil((high - from) / step));
  return Array.from({ length: count + 1 }, (_, i) => Math.round((from + i * step) * 100) / 100);
}

const show = (value: number) => value.toLocaleString('en-US', { maximumFractionDigits: 1 });

/** One line over time. Touch, hover or use the arrow keys to read a point. */
export function LineChart({
  label,
  unit,
  points,
}: {
  label: string;
  unit: string;
  points: ChartPoint[];
}) {
  const box = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(320);
  const [active, setActive] = useState<number | null>(null);
  const help = useId();

  useLayoutEffect(() => {
    const element = box.current;
    if (!element || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(() => setWidth(element.clientWidth || 320));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const last = points.at(-1);
  if (!last) return null;

  const ticks = scale(points.map((p) => p.value));
  const bottom = ticks[0] ?? 0;
  const top = ticks.at(-1) ?? 1;
  const times = points.map((p) => fromDateKey(p.date).getTime());
  const start = times[0] ?? 0;
  const span = (times.at(-1) ?? 0) - start;
  const innerWidth = width - PAD.left - PAD.right;
  const innerHeight = HEIGHT - PAD.top - PAD.bottom;
  const x = (i: number) =>
    PAD.left + (span ? ((times[i] ?? start) - start) / span : 0.5) * innerWidth;
  const y = (value: number) => PAD.top + (1 - (value - bottom) / (top - bottom)) * innerHeight;

  const shown = active === null ? undefined : points[active];
  const lastIndex = points.length - 1;

  function point(event: PointerEvent<SVGSVGElement>) {
    const at = event.clientX - event.currentTarget.getBoundingClientRect().left;
    const distances = points.map((_, i) => Math.abs(x(i) - at));
    setActive(distances.indexOf(Math.min(...distances)));
  }

  function step(event: KeyboardEvent) {
    const move = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    if (!move) return;
    event.preventDefault();
    setActive(Math.min(lastIndex, Math.max(0, (active ?? lastIndex) + move)));
  }

  return (
    <div className="line-chart" ref={box}>
      <svg
        width={width}
        height={HEIGHT}
        role="img"
        tabIndex={0}
        aria-label={`${label}, ${points.length} points, latest ${show(last.value)} ${unit}`}
        aria-describedby={help}
        onPointerDown={point}
        onPointerMove={point}
        onPointerLeave={() => setActive(null)}
        onFocus={(event) => event.currentTarget.matches(':focus-visible') && setActive(lastIndex)}
        onBlur={() => setActive(null)}
        onKeyDown={step}
      >
        {ticks.map((tick) => (
          <g key={tick}>
            <line className="grid" x1={PAD.left} x2={width - PAD.right} y1={y(tick)} y2={y(tick)} />
            <text x={PAD.left - 8} y={y(tick)} dy="0.32em" textAnchor="end">
              {show(tick)}
            </text>
          </g>
        ))}
        <text x={span ? PAD.left : width / 2} y={HEIGHT - 6} textAnchor={span ? 'start' : 'middle'}>
          {formatShortDate(points[0]?.date ?? last.date)}
        </text>
        {span > 0 && (
          <text x={width - PAD.right} y={HEIGHT - 6} textAnchor="end">
            {formatShortDate(last.date)}
          </text>
        )}
        <polyline points={points.map((p, i) => `${x(i)},${y(p.value)}`).join(' ')} />
        {active !== null && (
          <line
            className="crosshair"
            x1={x(active)}
            x2={x(active)}
            y1={PAD.top}
            y2={HEIGHT - PAD.bottom}
          />
        )}
        {points.map(
          (p, i) =>
            (points.length <= MAX_DOTS || i === lastIndex || i === active) && (
              <circle key={i} cx={x(i)} cy={y(p.value)} r={i === active ? 6 : 4} />
            ),
        )}
        {active === null && (
          <text
            className="latest"
            x={x(lastIndex)}
            y={y(last.value) - 12}
            textAnchor={span ? 'end' : 'middle'}
          >
            {show(last.value)} {unit}
          </text>
        )}
      </svg>
      {shown && active !== null && (
        <div
          className="chart-tip"
          // Kept inside the chart at both ends.
          style={{ left: Math.min(width - 70, Math.max(70, x(active))) }}
        >
          <b>
            {show(shown.value)} {unit}
          </b>
          {shown.detail && <span>{shown.detail}</span>}
          <span>{formatShortDate(shown.date)}</span>
        </div>
      )}
      <span id={help} hidden>
        Use the left and right arrow keys to read each point.
      </span>
      <span className="chart-live" aria-live="polite">
        {shown && `${formatShortDate(shown.date)}: ${show(shown.value)} ${unit}`}
      </span>
    </div>
  );
}
