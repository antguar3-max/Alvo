import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter } from 'react-router';
import { RouterProvider } from 'react-router/dom';
import { beforeEach, expect, it } from 'vitest';
import { routes } from '@/app/App';
import { ConfirmProvider } from '@/components/ConfirmProvider';
import { store } from '@/data/store';
import { addDays, toDateKey } from '@/domain/dates';
import { journalOn, sleepOn } from '@/domain/mind';

const today = toDateKey(new Date());
const yesterday = toDateKey(addDays(new Date(), -1));
const docs = () => store.getState().docs;
const button = (name: string | RegExp) => screen.getByRole('button', { name });

beforeEach(() => {
  store.putAll(Object.fromEntries(Object.keys(docs()).map((id) => [id, null])));
});

async function openMind() {
  render(
    <ConfirmProvider>
      <RouterProvider router={createMemoryRouter(routes, { initialEntries: ['/'] })} />
    </ConfirmProvider>,
  );
  const user = userEvent.setup();
  await user.click(screen.getByRole('link', { name: 'Mind' }));
  return user;
}

it('logs a night, earns XP, and starts the next one from the same times', async () => {
  const user = await openMind();
  await user.click(button('Previous day'));
  await user.click(button('Save sleep'));
  expect(screen.getByRole('alert').textContent).toContain('when you went to bed');
  fireEvent.change(screen.getByLabelText('Went to bed'), { target: { value: '23:15' } });
  fireEvent.change(screen.getByLabelText('Woke up'), { target: { value: '07:00' } });
  await user.click(button('Good'));
  await user.click(button('Save sleep'));
  expect(screen.getByText('7 h 45 m')).toBeTruthy();
  expect(screen.getByText('+20 XP')).toBeTruthy();
  expect(sleepOn(docs(), yesterday)).toMatchObject({ bed: '23:15', rested: 4 });

  await user.click(button('Next day'));
  expect(screen.getByLabelText('Went to bed')).toHaveProperty('value', '23:15');
  expect(button('Good').getAttribute('aria-pressed')).toBe('false');
  expect(sleepOn(docs(), today)).toBeUndefined();
});

it('keeps a journal that saves as you type, with other days to look back on', async () => {
  const user = await openMind();
  await user.click(button('Journal'));
  await user.click(button('Previous day'));
  await user.click(button('Low'));
  await user.type(screen.getByRole('textbox'), 'Long day.');
  await user.click(button('Next day'));
  expect(screen.getByRole('textbox')).toHaveProperty('value', '');
  await user.click(button('Great'));
  await user.click(button('Great'));
  expect(docs()).not.toHaveProperty(`j-${today}`);

  await user.click(screen.getByRole('link', { name: /Long day.*Low/ }));
  expect(screen.getByRole('textbox')).toHaveProperty('value', 'Long day.');
  expect(journalOn(docs(), yesterday).mood).toBe(2);
});
