import { useSyncExternalStore } from 'react';
import type { SyncMeta } from '@/domain/sync';
import { SEED } from './seed';
import { localDocStorage } from './storage';
import { store } from './store';
import { createSync, type MetaStorage } from './syncEngine';

const KEY = 'tw-sync';
const ASKED_KEY = 'tw-asked-sign-in';

const localMetaStorage: MetaStorage = {
  load() {
    try {
      return JSON.parse(localStorage.getItem(KEY) ?? 'null') as SyncMeta | null;
    } catch {
      return null;
    }
  },
  save(meta) {
    try {
      if (meta) localStorage.setItem(KEY, JSON.stringify(meta));
      else localStorage.removeItem(KEY);
    } catch {
      // Storage is blocked. The app already warns that nothing is being saved.
    }
  },
};

export const sync = createSync({
  store,
  seed: SEED,
  meta: localMetaStorage,
  loadRemote: () => import('./firebase').then((module) => module.firebaseRemote),
  readDocs() {
    const { docs, saveFailed } = store.getState();
    return saveFailed ? docs : (localDocStorage.load() ?? docs);
  },
});

export const useSync = () => useSyncExternalStore(sync.subscribe, sync.getState);

/** Starts syncing, and tries again whenever the app is reopened or back online. */
export function startSync() {
  void sync.wake();
  addEventListener('online', () => void sync.wake());
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') void sync.wake();
  });
}

/** The sign-in page opens by itself once per device. */
export function shouldOfferSignIn() {
  try {
    return sync.getState().phase === 'out' && !localStorage.getItem(ASKED_KEY);
  } catch {
    return false;
  }
}

export function dontOfferSignIn() {
  try {
    localStorage.setItem(ASKED_KEY, '1');
  } catch {
    // Storage is blocked, so shouldOfferSignIn stays quiet too.
  }
}
