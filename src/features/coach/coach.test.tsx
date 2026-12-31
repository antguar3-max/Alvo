import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter } from 'react-router';
import { RouterProvider } from 'react-router/dom';
import { beforeEach, expect, it } from 'vitest';
import { routes } from '@/app/App';
import { store } from '@/data/store';

const button = (name: string | RegExp) => screen.getByRole('button', { name });
const inGroup = (group: string, name: string) =>
  screen
    .getAllByRole('button', { name })
    .find((b) => b.closest('[role="group"]')?.textContent?.startsWith(group))!;

beforeEach(() => {
  store.putAll(Object.fromEntries(Object.keys(store.getState().docs).map((id) => [id, null])));
});

async function answerAll(health: 'Yes' | 'No') {
  const user = userEvent.setup();
  const router = createMemoryRouter(routes, { initialEntries: ['/coach'] });
  render(<RouterProvider router={router} />);
  await user.click(screen.getByRole('link', { name: 'Start' }));

  await user.click(button('Next'));
  expect(screen.getByRole('alert').textContent).toBe('Answer each question first.');
  await user.click(button('Build muscle'));
  await user.click(button('6 months to 3 years'));
  await user.click(button('Next'));

  await user.type(screen.getByLabelText('Age'), '30');
  await user.type(screen.getByLabelText('Weight (lb)'), '170');
  await user.type(screen.getByLabelText('Height (ft)'), '5');
  await user.type(screen.getByLabelText('Height (in)'), '10');
  await user.click(button('Male'));
  await user.click(button('Next'));

  await user.click(button('4'));
  await user.click(button('Next'));

  await user.click(button('Mostly sitting'));
  await user.click(button('None'));
  await user.click(button('6 to 7 hours'));
  await user.click(button('Next'));

  await user.click(button('2'));
  await user.click(inGroup('Do you take creatine', 'No'));
  await user.click(inGroup('Do any of these', health));
  await user.click(button('See my plan'));
  return user;
}

it('turns answers into a plan, and adds a suggested exercise to the week', async () => {
  const user = await answerAll('No');
  expect(await screen.findByText('Build muscle, stay lean')).toBeTruthy();
  expect(screen.getByText('Get to 7 hours of sleep')).toBeTruthy();
  expect(store.getState().docs.profile).toMatchObject({ weight: '170' });

  await user.click(button(/^Chest/));
  await user.selectOptions(screen.getByLabelText('Add to'), 'Tuesday');
  await user.click(button('Add Incline Dumbbell Press'));
  expect(store.getState().docs['plan-1']).toMatchObject({
    ex: [{ id: 'incline-dumbbell-press', sets: 2, reps: '8-12' }],
  });
  expect(screen.getByText('2 of 10')).toBeTruthy();

  await user.type(screen.getByLabelText("Today's weight (lb)"), '171.5');
  await user.click(button('Log'));
  expect(screen.getByText('171.5 lb')).toBeTruthy();
  expect(store.getState().docs.profile).toMatchObject({ weight: '171.5' });
});

it('leaves out numbers after a yes to the health question', async () => {
  await answerAll('Yes');
  expect(await screen.findByText(/Check with your doctor/)).toBeTruthy();
  expect(screen.queryByText('calories a day')).toBeNull();
  expect(screen.queryByText('Weekly sets in your plan')).toBeNull();
});
