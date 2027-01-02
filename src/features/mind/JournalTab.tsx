import { useState } from 'react';
import { Link } from 'react-router';
import { paths } from '@/app/paths';
import { Button } from '@/components/Button';
import { store, useDocs } from '@/data/store';
import { fromDateKey } from '@/domain/dates';
import { journalOn, otherEntries, saveJournal } from '@/domain/mind';
import type { Rating } from '@/domain/types';
import { saveAndReward } from '@/features/level/rewards';
import { MOOD_NAMES } from './names';
import { RatingPicker } from './RatingPicker';

const PAGE = 10;

export function JournalTab({ date }: { date: string }) {
  const docs = useDocs();
  const [shown, setShown] = useState(PAGE);
  const entry = journalOn(docs, date);
  const others = otherEntries(docs, date);

  function pickMood(mood: Rating) {
    const current = journalOn(store.getState().docs, date);
    saveAndReward(saveJournal({ ...current, mood: mood === current.mood ? null : mood }));
  }

  return (
    <>
      <section className="card stack">
        <h2>How was your day?</h2>
        <RatingPicker label="Mood" names={MOOD_NAMES} value={entry.mood} onPick={pickMood} />
        <label>
          Anything on your mind? It’s optional.
          <textarea
            rows={7}
            maxLength={5000}
            value={entry.text}
            // Saved on every key, so closing the app never loses an entry.
            onChange={(event) =>
              store.putAll(
                saveJournal({
                  ...journalOn(store.getState().docs, date),
                  text: event.target.value,
                }),
              )
            }
          />
        </label>
        <p className="muted small">Saves as you type.</p>
      </section>
      {others.length > 0 && (
        <section className="section">
          <h2 className="journal-past">Other entries</h2>
          {others.slice(0, shown).map((other) => (
            <Link className="list-item" key={other.date} to={paths.mind('journal', other.date)}>
              <span>
                <span className="muted small">
                  {fromDateKey(other.date).toLocaleDateString('en-US', {
                    weekday: 'short',
                    month: 'short',
                    day: 'numeric',
                  })}
                </span>
                <span className="journal-preview">{other.text.trim() || 'No words that day'}</span>
              </span>
              {other.mood && <span className="muted">{MOOD_NAMES[other.mood]}</span>}
            </Link>
          ))}
          {others.length > shown && (
            <Button className="wide" onClick={() => setShown(shown + PAGE)}>
              Show more
            </Button>
          )}
        </section>
      )}
    </>
  );
}
