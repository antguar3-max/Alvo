import type { Docs } from '@/domain/types';

/**
 * The starting plan, used only when this browser has no saved data. This file is public:
 * keep names, body stats and workout logs out of it and restore them from a backup instead.
 */
export const SEED: Docs = {
  'plan-6': {
    k: 'plan',
    day: 6,
    name: 'Chest',
    since: '2026-12-30',
    ex: [
      {
        id: 'dumbbell-bench-press',
        n: 'Dumbbell Bench Press',
        k: 'w',
        sets: 2,
        reps: '8-12',
        weight: '',
      },
      {
        id: 'smith-machine-incline-press',
        n: 'Smith Machine Incline Press',
        k: 'w',
        sets: 2,
        reps: '8-12',
        weight: '',
      },
      { id: 'pec-deck', n: 'Pec Deck', k: 'w', sets: 2, reps: '8-12', weight: '' },
      { id: 'x-1798638025538', n: 'Assisted Dips', k: 'w', sets: 2, reps: '8-12', weight: '' },
    ],
  },
  'x-1798638025538': { k: 'x', n: 'Assisted Dips', c: 'Chest', kind: 'w' },
};
