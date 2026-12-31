import { tipFor } from './tips';
import type { Docs, ExerciseKind, SettingsDoc } from './types';

const MIN_SECONDS = 15;
const MAX_SECONDS = 600;

function getSettings(docs: Docs): SettingsDoc {
  return docs.settings?.k === 'settings' ? docs.settings : { k: 'settings' };
}

/** The length saved for this exercise, else 2:30 for compound lifts and 1:30 for the rest. */
export function restSeconds(
  docs: Docs,
  exercise: { id: string; n: string; k: ExerciseKind },
): number {
  return getSettings(docs).rest?.[exercise.id] ?? (tipFor(exercise).compound ? 150 : 90);
}

export function withRestSeconds(docs: Docs, exerciseId: string, seconds: number): SettingsDoc {
  const settings = getSettings(docs);
  const clamped = Math.min(MAX_SECONDS, Math.max(MIN_SECONDS, seconds));
  return { ...settings, rest: { ...settings.rest, [exerciseId]: clamped } };
}
