import { describe, expect, it } from 'vitest';
import { isDoc } from './backup';
import {
  checkSleep,
  formatMinutes,
  formatTime,
  journalOn,
  lastSleepBefore,
  minutesSlept,
  otherEntries,
  removeSleep,
  saveJournal,
  saveSleep,
  sleepWeek,
} from './mind';
import type { Docs } from './types';

const night = (date: string, bed = '23:00', wake = '07:00') =>
  saveSleep({ date, bed, wake, rested: 4 });

describe('sleep', () => {
  it('measures a night before or after midnight', () => {
    expect(minutesSlept({ bed: '23:15', wake: '07:00' })).toBe(465);
    expect(minutesSlept({ bed: '00:30', wake: '08:00' })).toBe(450);
  });

  it('catches missing times, mixed up AM and PM, and a missing rating', () => {
    expect(checkSleep('', '07:00', 3)).toBe('times');
    expect(checkSleep('11:00', '07:00', 3)).toBe('length');
    expect(checkSleep('07:00', '07:00', 3)).toBe('length');
    expect(checkSleep('23:00', '07:00', null)).toBe('rested');
    expect(checkSleep('23:00', '07:00', 3)).toBeNull();
  });

  it('averages only the nights that were logged in the last seven', () => {
    const docs: Docs = {
      ...night('2027-01-01', '20:00'),
      ...night('2027-01-04'),
      ...night('2027-01-08', '01:00'),
    };
    const week = sleepWeek(docs, '2027-01-08');
    expect(week).toMatchObject({ average: 420, logged: 2 });
    expect(week.nights).toHaveLength(7);
    expect(week.nights[0]).toEqual({ date: '2027-01-02', minutes: null });
    expect(sleepWeek({}, '2027-01-08').average).toBeNull();
    expect(lastSleepBefore(docs, '2027-01-08')?.date).toBe('2027-01-04');
    expect(removeSleep('2027-01-04')).toEqual({ 'z-2027-01-04': null });
  });

  it('writes lengths and times the way people say them', () => {
    expect(formatMinutes(465)).toBe('7 h 45 m');
    expect(formatMinutes(480)).toBe('8 h');
    expect(['00:05', '12:00', '23:15'].map(formatTime)).toEqual([
      '12:05 AM',
      '12:00 PM',
      '11:15 PM',
    ]);
  });
});

describe('journal', () => {
  it('needs a mood or some words, not both', () => {
    const empty = journalOn({}, '2027-01-04');
    expect(saveJournal({ ...empty, text: '  ' })).toEqual({ 'j-2027-01-04': null });
    expect(saveJournal({ ...empty, mood: 2 })['j-2027-01-04']).toMatchObject({ mood: 2 });
    expect(saveJournal({ ...empty, text: 'Hi' })['j-2027-01-04']).toMatchObject({ text: 'Hi' });
  });

  it('lists the other entries, newest first', () => {
    const docs = Object.assign(
      {},
      ...['2027-01-04', '2027-01-06', '2027-01-05'].map((date) =>
        saveJournal({ k: 'journal', date, mood: 3, text: '' }),
      ),
    ) as Docs;
    expect(otherEntries(docs, '2027-01-06').map((e) => e.date)).toEqual([
      '2027-01-05',
      '2027-01-04',
    ]);
  });
});

it('can be backed up and synced, unless part of it is broken', () => {
  const sleep = night('2027-01-04')['z-2027-01-04'];
  const journal = { k: 'journal', date: '2027-01-04', mood: null, text: 'Hi' };
  expect(isDoc('z-2027-01-04', sleep)).toBe(true);
  expect(isDoc('z-2027-01-04', { ...sleep, bed: 'late' })).toBe(false);
  expect(isDoc('z-2027-01-04', { ...sleep, rested: 9 })).toBe(false);
  expect(isDoc('j-2027-01-04', journal)).toBe(true);
  expect(isDoc('j-2027-01-05', journal)).toBe(false);
  expect(isDoc('j-2027-01-04', { ...journal, text: 5 })).toBe(false);
});
