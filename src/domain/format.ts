import type { ExerciseKind, LoggedSet } from './types';

/** Reads user input as a number of zero or more. Accepts a decimal comma. */
export function parseNumber(value: unknown): number | null {
  const n = parseFloat(String(value ?? '').replace(',', '.'));
  return Number.isFinite(n) && n >= 0 ? n : null;
}

export function pluralize(n: number, word: string): string {
  return `${n} ${word}${n === 1 ? '' : 's'}`;
}

export function formatNumber(n: number): string {
  return Math.round(n).toLocaleString('en-US');
}

/** Seconds as m:ss. */
export function formatClock(seconds: number): string {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
}

/** Column headings for the two numbers logged per set. */
export const SET_COLUMNS: Record<ExerciseKind, { w: string; r: string }> = {
  w: { w: 'lb', r: 'Reps' },
  b: { w: '+ lb', r: 'Reps' },
  t: { w: 'lb', r: 'Sec' },
  c: { w: 'Miles', r: 'Min' },
};

/** Label for the target field in the planner. */
export const TARGET_LABEL: Record<ExerciseKind, string> = {
  w: 'Reps',
  b: 'Reps',
  t: 'Seconds',
  c: 'Minutes',
};

export function formatTarget(
  kind: ExerciseKind,
  target: { sets: number; reps: string; weight: string },
): string {
  const { sets, reps, weight } = target;
  if (kind === 'c') {
    const time = (sets > 1 ? `${sets} × ` : '') + (reps ? `${reps} min` : '');
    return [time, weight && `${weight} mi`].filter(Boolean).join(', ') || 'No target';
  }
  return `${sets} × ${reps || '?'}${kind === 't' ? ' sec' : ''}`;
}

export function formatSet(kind: ExerciseKind, { w, r }: LoggedSet): string {
  switch (kind) {
    case 'c':
      return [r != null && `${r} min`, w && `${w} mi`].filter(Boolean).join(', ');
    case 't':
      return `${w ? `${w} × ` : ''}${r ?? 0} s`;
    case 'b':
      return w ? `+${w} × ${r ?? 0}` : `${r ?? 0} reps`;
    case 'w':
      return `${w ?? 0} × ${r ?? 0}`;
  }
}
