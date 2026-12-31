import { useRef } from 'react';
import { DraftInput } from '@/components/DraftInput';
import { Icon } from '@/components/Icon';
import { parseNumber } from '@/domain/format';
import type { LoggedSet } from '@/domain/types';

interface Props {
  number: number;
  columns: { w: string; r: string };
  set: LoggedSet;
  /** Shown as placeholders, and used if the set is ticked while blank. */
  suggestion: LoggedSet;
  onChange: (change: Partial<LoggedSet>) => void;
  /** Returns the field still needed before the set can be ticked. */
  onTick: () => 'w' | 'r' | undefined;
}

const asText = (value: number | null) => (value === null ? '' : String(value));

export function SetRow({ number, columns, set, suggestion, onChange, onTick }: Props) {
  const weight = useRef<HTMLInputElement>(null);
  const reps = useRef<HTMLInputElement>(null);

  function handleTick() {
    const missing = onTick();
    if (missing) (missing === 'w' ? weight : reps).current?.focus();
  }

  return (
    <div className={`set-row ${set.d ? 'done' : ''}`}>
      <span className="muted">{number}</span>
      {(['w', 'r'] as const).map((field) => (
        <DraftInput
          key={field}
          ref={field === 'w' ? weight : reps}
          inputMode="decimal"
          maxLength={6}
          aria-label={`Set ${number} ${columns[field]}`}
          placeholder={asText(suggestion[field])}
          value={asText(set[field])}
          normalize={(text) => asText(parseNumber(text))}
          onCommit={(text) => onChange({ [field]: parseNumber(text) })}
        />
      ))}
      <button
        type="button"
        aria-pressed={Boolean(set.d)}
        aria-label={`Set ${number} done`}
        onClick={handleTick}
      >
        <Icon name="tick" size={20} />
      </button>
    </div>
  );
}
