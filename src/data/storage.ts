import type { Docs } from '@/domain/types';

/**
 * Where documents live. The rest of the app only sees this interface, so syncing to a
 * server later means writing another implementation, not changing screens.
 */
export interface DocStorage {
  /** null when nothing has been saved yet. */
  load(): Docs | null;
  /** Throws if the data could not be saved. */
  save(docs: Docs): void;
  /** Calls back when something else, such as another tab, changes the data. */
  onExternalChange(callback: () => void): () => void;
}

/** Same key as the original single-file app, so data saved there still opens. */
const KEY = 'tw';

/** Sets data that can't be parsed aside, because the next save would overwrite it. */
function keepUnreadable(raw: string) {
  try {
    localStorage.setItem(`${KEY}-unreadable`, raw);
  } catch {
    // Storage is full or blocked, so there is nowhere to keep it.
  }
}

export const localDocStorage: DocStorage = {
  load() {
    let raw: string | null = null;
    try {
      raw = localStorage.getItem(KEY);
      return raw ? (JSON.parse(raw) as Docs) : null;
    } catch {
      if (raw) keepUnreadable(raw);
      return null;
    }
  },
  save(docs) {
    localStorage.setItem(KEY, JSON.stringify(docs));
  },
  onExternalChange(callback) {
    const listener = (event: StorageEvent) => {
      if (event.key === KEY) callback();
    };
    addEventListener('storage', listener);
    return () => removeEventListener('storage', listener);
  },
};
