import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter } from 'react-router';
import { RouterProvider } from 'react-router/dom';
import { afterEach, expect, it, vi } from 'vitest';
import { routes } from '@/app/App';

afterEach(() => vi.unstubAllGlobals());

function open(reply: () => Promise<Response>) {
  const fetch = vi.fn<(url: string) => Promise<Response>>(reply);
  vi.stubGlobal('fetch', fetch);
  render(<RouterProvider router={createMemoryRouter(routes, { initialEntries: ['/fuel'] })} />);
  return { user: userEvent.setup(), fetch };
}

const product = {
  product_name: 'Oat rings',
  serving_size: '39g',
  nutriments: { 'energy-kcal_serving': 140, proteins_serving: 5 },
};

it('looks up a typed barcode when there is no camera', async () => {
  const { user, fetch } = open(async () => Response.json({ status: 1, product }));
  await user.click(screen.getByRole('link', { name: 'Scan a barcode' }));
  expect((await screen.findByRole('alert')).textContent).toContain('No camera found');

  const box = screen.getByLabelText(/type the number/);
  await user.type(box, '016000275288');
  await user.click(screen.getByRole('button', { name: 'Look up' }));
  expect(screen.getByText(/isn’t a product barcode/)).toBeTruthy();
  expect(fetch).not.toHaveBeenCalled();

  await user.clear(box);
  await user.type(box, '016000275287{Enter}');
  expect(await screen.findByRole('heading', { name: 'Oat rings' })).toBeTruthy();
  expect(screen.getByText('140')).toBeTruthy();
  expect(fetch.mock.calls[0]?.[0]).toContain('/016000275287?');
});

it('tells a missing product from a lost connection, and can try again', async () => {
  let online = false;
  const { user } = open(async () => {
    if (!online) throw new TypeError('offline');
    return new Response('{}', { status: 404 });
  });
  await user.click(screen.getByRole('link', { name: 'Scan a barcode' }));
  await user.type(screen.getByLabelText(/type the number/), '016000275287{Enter}');
  await user.click(await screen.findByRole('button', { name: 'Try again' }));
  online = true;
  await user.click(await screen.findByRole('button', { name: 'Try again' }));
  expect(await screen.findByText(/isn’t in the database/)).toBeTruthy();
});
