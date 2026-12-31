import { useMemo, useSyncExternalStore } from 'react';
import { fromDateKey, toDateKey } from '@/domain/dates';

function subscribe(onChange: () => void) {
  const timer = setInterval(onChange, 60_000);
  document.addEventListener('visibilitychange', onChange);
  return () => {
    clearInterval(timer);
    document.removeEventListener('visibilitychange', onChange);
  };
}

/** Midnight today. Screens left open overnight redraw when the date changes. */
export function useToday(): Date {
  const key = useSyncExternalStore(subscribe, () => toDateKey(new Date()));
  return useMemo(() => fromDateKey(key), [key]);
}
