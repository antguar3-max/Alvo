import type { Rating } from '@/domain/types';

export const RESTED_NAMES: Record<Rating, string> = {
  1: 'Drained',
  2: 'Tired',
  3: 'Okay',
  4: 'Good',
  5: 'Great',
};

export const MOOD_NAMES: Record<Rating, string> = {
  1: 'Rough',
  2: 'Low',
  3: 'Okay',
  4: 'Good',
  5: 'Great',
};
