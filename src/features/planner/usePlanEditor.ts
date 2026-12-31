import { useParams } from 'react-router';
import { parseDay } from '@/app/paths';
import { store, useDocs } from '@/data/store';
import { getPlan, planId, toSavedPlan } from '@/domain/plan';
import type { DayIndex, PlanDoc } from '@/domain/types';

export function savePlan(day: DayIndex, change: (plan: PlanDoc) => PlanDoc) {
  const plan = change(getPlan(store.getState().docs, day));
  store.put(planId(day), toSavedPlan(plan, new Date()));
}

/** The plan for the day named in the address, or null if that isn't a day. */
export function usePlanEditor() {
  const day = parseDay(useParams().day);
  const docs = useDocs();
  if (day === undefined) return null;
  return {
    day,
    plan: getPlan(docs, day),
    save: (change: (plan: PlanDoc) => PlanDoc) => savePlan(day, change),
  };
}
