import { useOutletContext } from 'react-router';
import type { Category, DayIndex, LibraryExercise, PlanDoc } from '@/domain/types';

/** Shared by the exercise list and the new exercise form, so the search survives between them. */
export interface Picker {
  day: DayIndex;
  plan: PlanDoc;
  query: string;
  setQuery: (query: string) => void;
  category: Category | 'All';
  setCategory: (category: Category | 'All') => void;
  /** Ids added during this visit. Only these can be taken off again from the list. */
  added: string[];
  add: (exercise: Pick<LibraryExercise, 'id' | 'name' | 'kind'>) => void;
  remove: (id: string) => void;
}

export const usePicker = () => useOutletContext<Picker>();
