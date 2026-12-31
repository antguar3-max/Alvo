import { useSyncExternalStore } from 'react';
import { createDocStore } from './docStore';
import { SEED } from './seed';
import { localDocStorage } from './storage';

/** The app's one store. */
export const store = createDocStore(localDocStorage, SEED);

export const useStore = () => useSyncExternalStore(store.subscribe, store.getState);
export const useDocs = () => useStore().docs;
