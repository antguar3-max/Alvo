import { useSearchParams } from 'react-router';
import type { MindTab } from '@/app/paths';
import { useToday } from '@/app/useToday';
import { DayPicker } from '@/components/DayPicker';
import { parseDateKey, toDateKey } from '@/domain/dates';
import { JournalTab } from './JournalTab';
import './mind.css';
import { SleepTab } from './SleepTab';

const TABS: { tab: MindTab; label: string }[] = [
  { tab: 'sleep', label: 'Sleep' },
  { tab: 'journal', label: 'Journal' },
];

export function MindPage() {
  const today = toDateKey(useToday());
  const [params, setParams] = useSearchParams();
  const requested = parseDateKey(params.get('day'));
  const date = requested && requested < today ? requested : today;
  const open: MindTab = params.get('tab') === 'journal' ? 'journal' : 'sleep';

  const show = (tab: MindTab, day: string) =>
    // Today is left out of the address, so an open page rolls over at midnight.
    setParams({ tab, ...(day === today ? {} : { day }) }, { replace: true });

  return (
    <>
      <header className="page-header row row-tight row-spread">
        <h1>Mind</h1>
        <DayPicker date={date} onChange={(day) => show(open, day)} />
      </header>
      <div className="segments mind-tabs" role="group" aria-label="Sections">
        {TABS.map(({ tab, label }) => (
          <button
            key={tab}
            type="button"
            aria-pressed={tab === open}
            onClick={() => show(tab, date)}
          >
            {label}
          </button>
        ))}
      </div>
      {/* The key starts each day with a fresh form. */}
      {open === 'sleep' ? (
        <SleepTab key={date} date={date} />
      ) : (
        <JournalTab key={date} date={date} />
      )}
    </>
  );
}
