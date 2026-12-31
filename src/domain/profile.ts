import { finishedSessions, volume } from './sessions';
import type { Docs, ProfileDoc } from './types';

export const GOALS = [
  'Build muscle',
  'Get stronger',
  'Lose fat',
  'Improve endurance',
  'Run farther',
  'Stay healthy',
];

export function getProfile(docs: Docs): ProfileDoc {
  const saved = docs.profile?.k === 'profile' ? docs.profile : undefined;
  return {
    name: '',
    weight: '',
    ft: '',
    inch: '',
    target: '',
    goals: [],
    goal: '',
    ...saved,
    k: 'profile',
  };
}

export function initials(name: string): string {
  const words = name.trim().split(/\s+/);
  const first = words[0] ?? '';
  const last = words.length > 1 ? words.at(-1) : undefined;
  return (last ? first.charAt(0) + last.charAt(0) : first.slice(0, 2)).toUpperCase();
}

export function allTimeStats(docs: Docs) {
  const sessions = finishedSessions(docs);
  return {
    workouts: sessions.length,
    sets: sessions.reduce((total, s) => total + s.ex.reduce((n, e) => n + e.sets.length, 0), 0),
    pounds: sessions.reduce((total, s) => total + volume(s), 0),
    firstDate: sessions.at(-1)?.date,
  };
}
