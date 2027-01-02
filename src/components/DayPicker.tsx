import { useToday } from '@/app/useToday';
import { addDays, fromDateKey, toDateKey } from '@/domain/dates';
import { Button } from './Button';
import { Icon } from './Icon';

function dayTitle(date: string, today: Date) {
  if (date === toDateKey(today)) return 'Today';
  if (date === toDateKey(addDays(today, -1))) return 'Yesterday';
  return fromDateKey(date).toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
}

/** Arrows to an earlier day and back, up to today. */
export function DayPicker({ date, onChange }: { date: string; onChange: (date: string) => void }) {
  const today = useToday();
  const move = (days: number) => onChange(toDateKey(addDays(fromDateKey(date), days)));
  return (
    <div className="row row-tight day-picker">
      <Button aria-label="Previous day" onClick={() => move(-1)}>
        <Icon name="previous" size={20} />
      </Button>
      <span aria-live="polite">{dayTitle(date, today)}</span>
      <Button aria-label="Next day" disabled={date >= toDateKey(today)} onClick={() => move(1)}>
        <Icon name="next" size={20} />
      </Button>
    </div>
  );
}
