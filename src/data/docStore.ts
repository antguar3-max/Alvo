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
  const writeListeners = new Set<(ids: string[]) => void>();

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

  function apply(changes: Record<string, Doc | null>) {
    const docs = { ...state.docs };
    for (const [id, doc] of Object.entries(changes)) {
      if (doc) docs[id] = doc;
      else delete docs[id];
    }
    commit(docs);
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
      apply(changes);
      const ids = Object.keys(changes);
      writeListeners.forEach((listener) => listener(ids));
    },
    /** Saves changes that came from the account, so they aren't sent back to it. */
    receive(changes: Record<string, Doc | null>) {
      if (Object.keys(changes).length) apply(changes);
    },
    /** Calls back with the ids of documents changed on this device. */
    onWrite(listener: (ids: string[]) => void) {
      writeListeners.add(listener);
      return () => void writeListeners.delete(listener);
    },
    put(id: string, doc: Doc | null) {
      this.putAll({ [id]: doc });
    },
  };
}

export type DocStore = ReturnType<typeof createDocStore>;
