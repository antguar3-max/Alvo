import type { Doc, Docs } from '@/domain/types';
import type { DocStorage } from './storage';

export interface StoreState {
  docs: Docs;
  /** Set while changes are not being saved. */
  saveFailed: boolean;
}

/** Holds every document in memory and saves on each change. All writes go through here. */
export function createDocStore(storage: DocStorage, seed: Docs = {}) {
  let state: StoreState = { docs: storage.load() ?? seed, saveFailed: false };
  const listeners = new Set<() => void>();

  function setState(next: StoreState) {
    state = next;
    listeners.forEach((listener) => listener());
  }

  function commit(docs: Docs) {
    let saveFailed = false;
    try {
      storage.save(docs);
    } catch {
      saveFailed = true;
    }
    setState({ docs, saveFailed });
  }

  storage.onExternalChange(() => setState({ docs: storage.load() ?? {}, saveFailed: false }));

  return {
    getState: () => state,
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => void listeners.delete(listener);
    },
    /** Saves several documents at once. A null value deletes that document. */
    putAll(changes: Record<string, Doc | null>) {
      const docs = { ...state.docs };
      for (const [id, doc] of Object.entries(changes)) {
        if (doc) docs[id] = doc;
        else delete docs[id];
      }
      commit(docs);
    },
    put(id: string, doc: Doc | null) {
      this.putAll({ [id]: doc });
    },
  };
}

export type DocStore = ReturnType<typeof createDocStore>;
