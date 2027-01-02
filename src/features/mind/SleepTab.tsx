import { useState, type FormEvent } from 'react';
import { useToday } from '@/app/useToday';
import { Bars } from '@/components/Bars';
import { Button } from '@/components/Button';
import { store, useDocs } from '@/data/store';
import { DAY_NAMES, dayIndexOf, fromDateKey, toDateKey } from '@/domain/dates';
import { pluralize } from '@/domain/format';
import {
  checkSleep,
  formatMinutes,
  formatTime,
  lastSleepBefore,
  minutesSlept,
  removeSleep,
  saveSleep,
  sleepOn,
  sleepWeek,
  type SleepProblem,
} from '@/domain/mind';
import type { Rating, SleepDoc } from '@/domain/types';
import { saveAndReward } from '@/features/level/rewards';
import { RESTED_NAMES } from './names';
import { RatingPicker } from './RatingPicker';

const PROBLEMS: Record<SleepProblem, string> = {
  times: 'Enter when you went to bed and when you woke up.',
  length: 'Those times don’t add up to a night. Check AM and PM.',
  rested: 'Pick how rested you felt.',
};

function SleepForm({
  date,
  night,
  onDone,
}: {
  date: string;
  night?: SleepDoc;
  onDone: () => void;
}) {
  // Most nights are alike, so a new one starts from the last one's times.
  const [start] = useState(() => night ?? lastSleepBefore(store.getState().docs, date));
  const [bed, setBed] = useState(start?.bed ?? '');
  const [wake, setWake] = useState(start?.wake ?? '');
  const [rested, setRested] = useState<Rating | null>(night?.rested ?? null);
  const [problem, setProblem] = useState<SleepProblem | null>(null);

  function submit(event: FormEvent) {
    event.preventDefault();
    const found = checkSleep(bed, wake, rested);
    setProblem(found);
    if (found || rested === null) return;
    saveAndReward(saveSleep({ date, bed, wake, rested }));
    onDone();
  }

  return (
    <form className="stack sleep-form" onSubmit={submit}>
      <div className="sleep-times">
        <label>
          Went to bed
          <input type="time" value={bed} onChange={(event) => setBed(event.target.value)} />
        </label>
        <label>
          Woke up
          <input type="time" value={wake} onChange={(event) => setWake(event.target.value)} />
        </label>
      </div>
      <div>
        <p className="muted small">How rested did you feel?</p>
        <RatingPicker
          label="How rested you felt"
          names={RESTED_NAMES}
          value={rested}
          onPick={setRested}
        />
      </div>
      {problem && (
        <p className="mind-problem" role="alert">
          {PROBLEMS[problem]}
        </p>
      )}
      <Button type="submit" variant="primary">
        Save sleep
      </Button>
    </form>
  );
}

export function SleepTab({ date }: { date: string }) {
  const docs = useDocs();
  const today = toDateKey(useToday());
  const [editing, setEditing] = useState(false);
  const night = sleepOn(docs, date);
  const { nights, average, logged } = sleepWeek(docs, date);

  return (
    <>
      <section className="card">
        <h2>{date === today ? 'Last night' : 'The night before'}</h2>
        {night && !editing ? (
          <>
            <p className="sleep-total">{formatMinutes(minutesSlept(night))}</p>
            <p className="muted">
              {formatTime(night.bed)} to {formatTime(night.wake)}, felt{' '}
              {RESTED_NAMES[night.rested].toLowerCase()}
            </p>
            <div className="row section">
              <Button onClick={() => setEditing(true)}>Edit</Button>
              <Button
                variant="ghost"
                className="danger"
                onClick={() => store.putAll(removeSleep(date))}
              >
                Delete
              </Button>
            </div>
          </>
        ) : (
          <SleepForm date={date} night={night} onDone={() => setEditing(false)} />
        )}
      </section>
      <section className="card">
        <h2>{date === today ? 'Last 7 nights' : '7 nights up to this day'}</h2>
        {average === null ? (
          <p className="muted sleep-average">Log a night to start your week.</p>
        ) : (
          <>
            <p className="muted sleep-average">
              Average {formatMinutes(average)} over {pluralize(logged, 'night')}
            </p>
            <Bars
              // Ten hours fits nearly every night, so bars stay comparable week to week.
              minScale={600}
              bars={nights.map(({ date: key, minutes }) => ({
                key,
                label: DAY_NAMES[dayIndexOf(fromDateKey(key))].charAt(0),
                value: minutes ?? 0,
                text: minutes === null ? '–' : (minutes / 60).toFixed(1),
              }))}
            />
            <p className="muted small">Hours each night, by the morning you woke up.</p>
          </>
        )}
      </section>
    </>
  );
}
