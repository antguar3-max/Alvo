import { useSyncExternalStore } from 'react';
import { store } from '@/data/store';
import { getProgress, rewardBetween, type Reward } from '@/domain/level';
import type { Doc } from '@/domain/types';

const SHOW_MS = 5000;

let reward: Reward | null = null;
let timer: ReturnType<typeof setTimeout> | undefined;
const listeners = new Set<() => void>();

function show(next: Reward | null) {
  clearTimeout(timer);
  reward = next;
  if (next) timer = setTimeout(() => show(null), SHOW_MS);
  listeners.forEach((listener) => listener());
}

export const dismissReward = () => show(null);

export const useReward = () =>
  useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => void listeners.delete(listener);
    },
    () => reward,
  );

/**
 * Saves something that can earn XP, and shows what it earned. Called where things are logged,
 * so syncing or importing a backup doesn't set it off.
 */
export function saveAndReward(changes: Record<string, Doc | null>) {
  const now = new Date();
  const before = getProgress(store.getState().docs, now);
  store.putAll(changes);
  const earned = rewardBetween(before, getProgress(store.getState().docs, now));
  if (earned) show(earned);
}
