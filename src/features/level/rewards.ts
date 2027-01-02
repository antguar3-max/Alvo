import { useSyncExternalStore } from 'react';
import { store } from '@/data/store';
import { getProgress, rewardBetween, type Reward as Earned } from '@/domain/level';
import { newRecords } from '@/domain/records';
import type { Doc } from '@/domain/types';

export interface Reward extends Earned {
  /** Exercises with a new personal record. */
  records: string[];
}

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
 * Saves something that can earn XP or a record, and shows what it earned. Called where things are logged,
 * so syncing or importing a backup doesn't set it off.
 */
export function saveAndReward(changes: Record<string, Doc | null>) {
  const now = new Date();
  const old = store.getState().docs;
  store.putAll(changes);
  const { docs } = store.getState();
  const earned = rewardBetween(getProgress(old, now), getProgress(docs, now));
  const records = newRecords(old, docs);
  if (earned || records.length) {
    show({ ...(earned ?? { xp: 0, level: null, unlocked: [] }), records });
  }
}
