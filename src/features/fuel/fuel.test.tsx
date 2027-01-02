import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter } from 'react-router';
import { RouterProvider } from 'react-router/dom';
import { beforeEach, expect, it } from 'vitest';
import { routes } from '@/app/App';
import { ConfirmProvider } from '@/components/ConfirmProvider';
import { store } from '@/data/store';
import { addDays, toDateKey } from '@/domain/dates';
import { foodsOn } from '@/domain/food';
import type { CoachDoc, Docs } from '@/domain/types';

beforeEach(() => {
  store.putAll(Object.fromEntries(Object.keys(store.getState().docs).map((id) => [id, null])));
});

function open(docs: Docs = {}) {
  store.putAll(docs);
  const router = createMemoryRouter(routes, { initialEntries: ['/'] });
  render(
    <ConfirmProvider>
      <RouterProvider router={router} />
    </ConfirmProvider>,
  );
  return userEvent.setup();
}

const button = (name: string | RegExp) => screen.getByRole('button', { name });
const link = (name: string | RegExp) => screen.getByRole('link', { name });
const saved = (daysAgo = 0) =>
  foodsOn(store.getState().docs, toDateKey(addDays(new Date(), -daysAgo)));

it('adds a food to a meal, edits it and deletes it', async () => {
  const user = open();
  await user.click(link('Fuel'));
  await user.click(button(/^Lunch/));
  await user.click(link('Add food'));
  expect(screen.getByRole('heading', { name: 'Add to lunch' })).toBeTruthy();

  await user.type(screen.getByLabelText('Food name'), 'Chicken and rice');
  await user.type(screen.getByLabelText('Protein (g)'), '45');
  await user.type(screen.getByLabelText('Carbs (g)'), '60{Enter}');
  expect(screen.getByRole('alert').textContent).toContain('Enter the fat');
  expect(document.activeElement).toBe(screen.getByLabelText('Fat (g)'));
  await user.keyboard('10{Enter}');

  // Back on the same meal, with calories worked out.
  expect(button(/^Lunch/).getAttribute('aria-pressed')).toBe('true');
  expect(button(/^Lunch/).textContent).toBe('Lunch510');
  expect(saved()).toMatchObject([{ meal: 'lunch', kcal: 510, protein: 45 }]);

  await user.click(link(/Chicken and rice/));
  const calories = screen.getByLabelText('Calories');
  await user.clear(calories);
  await user.type(calories, '530');
  await user.click(button('Save'));
  expect(saved()).toMatchObject([{ kcal: 530 }]);

  await user.click(link(/Chicken and rice/));
  await user.click(button('Delete food'));
  await user.click(within(screen.getByRole('dialog')).getByText('Delete'));
  expect(await screen.findByText('Nothing for lunch yet.')).toBeTruthy();
  expect(saved()).toEqual([]);
});

it('logs to an earlier day, but never a later one', async () => {
  const user = open();
  await user.click(link('Fuel'));
  expect(button('Next day')).toHaveProperty('disabled', true);
  await user.click(button('Previous day'));
  await user.click(link('Add food'));
  await user.type(screen.getByLabelText('Food name'), 'Oats');
  for (const macro of ['Protein (g)', 'Carbs (g)', 'Fat (g)'])
    await user.type(screen.getByLabelText(macro), '0');
  await user.click(button('Add food'));
  expect(screen.getByText('Yesterday')).toBeTruthy();
  expect(saved(1)).toHaveLength(1);
  expect(saved()).toHaveLength(0);
});

it('shows Coach goals, and leaves them out when a doctor should set them', async () => {
  const coach: CoachDoc = {
    k: 'coach',
    goal: 'health',
    sex: 'm',
    age: 30,
    experience: 'some',
    days: 4,
    activity: 'mixed',
    cardio: 0,
    sleep: 8,
    proteinMeals: 3,
    focus: [],
    sore: [],
    creatine: false,
    caution: false,
    since: '2027-01-01',
    adjust: 0,
  };
  const user = open({
    coach,
    profile: {
      k: 'profile',
      name: '',
      weight: '160',
      ft: '5',
      inch: '10',
      target: '',
      goals: [],
      goal: '',
    },
  });
  await user.click(link('Fuel'));
  expect(screen.getByText(/^of [\d,]+ calories/)).toBeTruthy();
  store.put('coach', { ...coach, caution: true });
  expect(await screen.findByText('calories')).toBeTruthy();
  expect(screen.queryByText(/Goal|left|Set up Coach/)).toBeNull();
});

it('adds water, takes back the last drink and keeps a goal', async () => {
  const user = open();
  await user.click(link('Fuel'));
  await user.click(button('Add 16 oz of water'));
  await user.click(button('Add 24 oz of water'));
  await user.click(button('Undo'));
  await user.click(button('Set a daily goal'));
  await user.keyboard('100{Enter}');
  expect(screen.getByText('of 100 oz').textContent).toBe('16 of 100 oz');
  await user.click(button('Previous day'));
  expect(screen.getByText('of 100 oz').textContent).toBe('0 of 100 oz');
  expect(screen.queryByRole('button', { name: 'Undo' })).toBeNull();
});
