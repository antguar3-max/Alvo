import { useId } from 'react';
import type { Option } from './questions';

interface Props<T> {
  label: string;
  hint?: string;
  options: Option<T>[];
  isChosen: (value: T) => boolean;
  onChoose: (value: T) => void;
}

/** A question answered by tapping one or more buttons. */
export function Choice<T extends string | number | boolean>({
  label,
  hint,
  options,
  isChosen,
  onChoose,
}: Props<T>) {
  const id = useId();
  return (
    <div role="group" aria-labelledby={id}>
      <p className="question" id={id}>
        {label}
      </p>
      {hint && <p className="muted small">{hint}</p>}
      <div className="answers">
        {options.map((option) => (
          <button
            type="button"
            className="chip"
            key={String(option.value)}
            aria-pressed={isChosen(option.value)}
            onClick={() => onChoose(option.value)}
          >
            {option.label}
          </button>
        ))}
      </div>
    </div>
  );
}
