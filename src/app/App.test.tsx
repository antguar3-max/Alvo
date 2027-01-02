import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter } from 'react-router';
import { RouterProvider } from 'react-router/dom';
import { beforeEach, expect, it } from 'vitest';
import { ConfirmProvider } from '@/components/ConfirmProvider';
import { store } from '@/data/store';
import { DAY_NAMES, dayIndexOf } from '@/domain/dates';
import { finishedSessions } from '@/domain/sessions';
import type { Docs } from '@/domain/types';
import { plan, planned, session } from '@/test/builders';
import { routes } from './App';

function open(path: string, docs: Docs = {}) {
  store.putAll(docs);
  const router = createMemoryRouter(routes, { initialEntries: [path] });
  render(
    <ConfirmProvider>
      <RouterProvider router={router} />
    </ConfirmProvider>,
  );
  return { user: userEvent.setup(), router };
}

const button = (name: string | RegExp) => screen.getByRole('button', { name });
const link = (name: string | RegExp) => screen.getByRole('link', { name });

beforeEach(() => {
  store.putAll(Object.fromEntries(Object.keys(store.getState().docs).map((id) => [id, null])));
});

it('plans a day, logs a workout and shows the results', async () => {
  const { user, router } = open('/');
  await user.click(link('Create workout'));
  await user.type(screen.getByLabelText('Workout name'), 'Push day');
  await user.click(link('Add exercises'));
  await user.type(screen.getByRole('searchbox'), 'pec deck');
  await user.click(button(/^Pec Deck/));
  await user.click(link('Done, 1 added'));
  const sets = screen.getByLabelText('Sets');
  await user.clear(sets);
  await user.type(sets, '2');
  await user.click(link('Done'));
  await user.click(button('Start workout'));

  // With no weight yet, ticking sends you to the weight box.
  await user.click(button('Set 1 done'));
  expect(document.activeElement).toBe(screen.getByLabelText('Set 1 lb'));
  await user.keyboard('102.5');
  expect(screen.getByLabelText('Set 1 lb')).toHaveProperty('value', '102.5');
  await user.click(button('Set 1 done'));
  expect(button('Set 1 done').getAttribute('aria-pressed')).toBe('true');
  expect(screen.getByLabelText('Set 1 Reps')).toHaveProperty('value', '8');
  expect(screen.getByText('Resting')).toBeTruthy();

  await user.click(button('Finish workout'));
  await user.click(within(screen.getByRole('dialog')).getByText('Finish'));
  expect(await screen.findByRole('heading', { name: 'Push day' })).toBeTruthy();
  expect(router.state.location.pathname).toMatch(/^\/history\/s-/);
  expect(screen.getByText('102.5 × 8')).toBeTruthy();
  expect(finishedSessions(store.getState().docs)).toHaveLength(1);

  // The pop-up says what it earned and leads to the Level page.
  await user.click(link(/^\+100 XP.*Day one$/));
  expect(screen.getByText('100 XP to level 2')).toBeTruthy();
  expect(screen.getByText('1 of 16')).toBeTruthy();
  expect(screen.getAllByRole('img', { name: 'Unlocked' })).toHaveLength(1);
});

it('offers the workout in progress instead of starting a second one', async () => {
  const today = dayIndexOf(new Date());
  const running = { ...session('2027-01-04', 0), name: 'Legs', end: null };
  const { user, router } = open('/week', { [`plan-${today}`]: plan(today), 's-1': running });
  await user.click(button('Start workout'));
  await user.click(button('Open it'));
  expect(router.state.location.pathname).toBe('/workout/s-1/1');
});

it('discards a workout only after confirming', async () => {
  const { user, router } = open('/workout/s-1/1', {
    's-1': { ...session('2027-01-04', 0), end: null },
  });
  await user.click(button('Discard workout'));
  await user.click(button('Cancel'));
  expect(store.getState().docs).toHaveProperty('s-1');
  await user.click(button('Discard workout'));
  await user.click(button('Discard'));
  expect(store.getState().docs).not.toHaveProperty('s-1');
  expect(router.state.location.pathname).toBe('/week');
});

it('creates a custom exercise and adds it to the day', async () => {
  const { user, router } = open('/week/monday/exercises', {
    'plan-0': plan(0, { ex: [planned('a')] }),
  });
  await user.click(link('Create your own exercise'));
  await user.type(screen.getByLabelText('Name'), 'Belt Squat');
  await user.selectOptions(screen.getByLabelText('Category'), 'Quads');
  await user.click(button('Create and add'));
  expect(router.state.location.pathname).toBe('/week/monday/exercises');
  expect(button(/^Belt Squat/).getAttribute('aria-pressed')).toBe('true');
  expect(store.getState().docs['plan-0']).toMatchObject({ ex: [{ id: 'a' }, { n: 'Belt Squat' }] });
});

it('imports a backup without touching workouts already here', async () => {
  const { user } = open('/profile', { 's-1': session('2027-01-04', 0) });
  const backup = JSON.stringify({ profile: { k: 'profile', name: 'Sam', goals: [] } });
  await user.upload(screen.getByLabelText('Backup file'), new File([backup], 'b.json'));
  await user.click(within(await screen.findByRole('dialog')).getByText('Import'));
  expect(await screen.findByText('Backup imported.')).toBeTruthy();
  expect(screen.getByRole('heading', { name: 'Sam' })).toBeTruthy();
  expect(store.getState().docs).toHaveProperty('s-1');
});

it.each(['/nope', '/week/someday/edit', '/workout/s-404/1', '/history/s-404'])(
  'sends the unknown address %s somewhere useful',
  (path) => {
    open(path);
    expect(screen.getByRole('navigation', { name: 'Main' })).toBeTruthy();
  },
);

it('adds the tapped exercise even if leaving the search box rewrites the search', async () => {
  const { user } = open('/week/monday/exercises');
  const search = screen.getByRole('searchbox');
  // Autocorrect replaces the word as the box loses focus, before the tap becomes a click.
  search.addEventListener('blur', () =>
    fireEvent.change(search, { target: { value: 'something else' } }),
  );
  await user.type(search, 'pec deck');
  await user.click(screen.getByRole('button', { name: /^Pec Deck/ }));
  expect(store.getState().docs['plan-0']).toMatchObject({ ex: [{ id: 'pec-deck' }] });
});

it('logs a chosen rest day toward the streak, and can undo it', async () => {
  const { user } = open('/');
  await user.click(button('Make it a rest day'));
  await user.click(button('Log rest day'));
  expect(link('Streak: 1 day in a row')).toBeTruthy();
  await user.click(button('Undo'));
  expect(link('Streak: 0 days in a row')).toBeTruthy();
});

it('turns a rest day back into a workout day when an exercise is added', async () => {
  const { user } = open('/week/monday/exercises', { 'plan-0': plan(0, { ex: [], rest: true }) });
  await user.type(screen.getByRole('searchbox'), 'pec deck');
  await user.click(button(/^Pec Deck/));
  expect(store.getState().docs['plan-0']).not.toHaveProperty('rest');
});

it('announces a new PR, and shows its history and graph from Profile', async () => {
  const old = session('2027-01-04', 0, [{ w: 100, r: 8 }]);
  const running = {
    ...session('2027-01-11', 0, [{ w: 105, r: 8, d: true }]),
    end: null,
  };
  const { user } = open('/workout/s-2/1', { 's-1': old, 's-2': running });
  await user.click(button('Finish workout'));
  expect(await screen.findByText('New PR: pec-deck')).toBeTruthy();

  await user.click(link('Home'));
  await user.click(link('Profile'));
  await user.click(link(/^pec-deck.*105 × 8$/));
  expect(screen.getByText('Personal record')).toBeTruthy();
  const chart = screen.getByRole('img', {
    name: /^Estimated one-rep max, 2 points, latest 133 lb/,
  });
  chart.focus();
  await user.keyboard('{ArrowLeft}');
  expect(screen.getByText('Jan 4: 126.7 lb')).toBeTruthy();
});

it('opens the matching page from each part of Home', async () => {
  const today = dayIndexOf(new Date());
  const { user, router } = open('/', { [`plan-${today}`]: plan(today, { name: 'Push' }) });
  const at = () => router.state.location.pathname + router.state.location.search;
  const opens = async (name: RegExp | string, address: string) => {
    await user.click(link(name));
    expect(at()).toBe(address);
    await user.click(link('Home'));
  };
  await opens('Push', `/week?day=${DAY_NAMES[today].toLowerCase()}`);
  await opens(/^Calories: 0/, '/fuel');
  await opens(/^Protein: 0 g/, '/fuel');
  await opens(/^Water: 0 oz/, '/fuel');
  await opens('Sleep: Not logged, goal 7 h', '/mind?tab=sleep');
  await opens('Muscles this week', '/muscles');
  await user.click(button('Start workout'));
  expect(at()).toMatch(/^\/workout\/s-/);
});
