import { useState, type ComponentProps } from 'react';

interface Props extends Omit<ComponentProps<'input'>, 'value' | 'onChange' | 'onBlur'> {
  value: string;
  onCommit: (value: string) => void;
  /** Turns typed text into the form that gets saved. Trims by default. */
  normalize?: (text: string) => string;
}

/**
 * An input that saves on every keystroke but keeps the raw text while typing, so "12."
 * isn't rewritten to "12" before the decimal is finished.
 */
export function DraftInput({
  value,
  onCommit,
  normalize = (text) => text.trim(),
  ...props
}: Props) {
  const [draft, setDraft] = useState<string | null>(null);
  // If the saved value changed for another reason, such as ticking a set, show that instead.
  const shown = draft !== null && normalize(draft) === value ? draft : value;
  return (
    <input
      autoComplete="off"
      {...props}
      value={shown}
      onChange={(event) => {
        setDraft(event.target.value);
        onCommit(normalize(event.target.value));
      }}
      onBlur={() => setDraft(null)}
    />
  );
}
