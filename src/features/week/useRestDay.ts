import { useDocs } from '@/data/store';
import { useToday } from '@/app/useToday';
import { dateInWeek, toDateKey } from '@/domain/dates';
import { getPlan } from '@/domain/plan';
import { isRestLogged, restLogChange, makeRestDay } from '@/domain/restDays';
import { finishedSessions } from '@/domain/sessions';
import type { DayIndex } from '@/domain/types';
import { saveAndReward } from '@/features/level/rewards';
import { savePlan } from '@/features/planner/usePlanEditor';

/** A day of the current week as a rest day. */
export function useRestDay(day: DayIndex) {
  const docs = useDocs();
  const today = toDateKey(useToday());
  const date = dateInWeek(day, useToday());
  const key = toDateKey(date);
  const chosen = Boolean(getPlan(docs, day).rest);
  const logged = isRestLogged(docs, date);
  return {
    chosen,
    logged,
    /** Days ahead can't be logged yet, and a day with a workout already counts. */
    canLog:
      chosen && !logged && key <= today && !finishedSessions(docs).some((s) => s.date === key),
    choose: () => savePlan(day, makeRestDay),
    log: (done: boolean) => saveAndReward(restLogChange(date, done)),
  };
}
