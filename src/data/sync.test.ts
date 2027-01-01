import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { RemoteDoc, SyncMeta } from '@/domain/sync';
import type { Docs, ProfileDoc } from '@/domain/types';
import { plan, session } from '@/test/builders';
import { createDocStore } from './docStore';
import type { Remote, User } from './remote';
import { createSync } from './syncEngine';

const SEED: Docs = { 'plan-6': plan(6, { name: 'Starter' }) };
const profile = (name: string): ProfileDoc => ({
  k: 'profile',
  name,
  weight: '',
  ft: '',
  inch: '',
  target: '',
  goals: [],
  goal: '',
});

/** An account service in memory. `online = false` makes every request fail. */
function createServer() {
  const accounts = new Map<string, Map<string, RemoteDoc>>();
  const watchers = new Set<{ uid: string; onDocs: (docs: RemoteDoc[]) => void }>();
  let clock = 1;
  const server = { online: true, docs: (uid: string) => accounts.get(uid) ?? new Map() };

  function connect(): Remote {
    let user: User | null = null;
    let onUser: (user: User | null) => void = () => {};
    const request = async () => {
      await Promise.resolve();
      if (!server.online) throw Object.assign(new Error('offline'), { code: 'unavailable' });
    };
    const enter = async (email: string) => {
      await request();
      user = { uid: email, email };
      if (!accounts.has(email)) accounts.set(email, new Map());
      onUser(user);
      return user;
    };
    return {
      onUser(callback) {
        onUser = callback;
        callback(user);
        return () => {};
      },
      signIn: enter,
      signUp: enter,
      resetPassword: request,
      async signOut() {
        user = null;
        onUser(null);
      },
      async fetchAll(uid) {
        await request();
        return [...server.docs(uid).values()];
      },
      watch(uid, since, onDocs) {
        const watcher = { uid, onDocs };
        watchers.add(watcher);
        onDocs([...server.docs(uid).values()].filter((d) => d.saved > since));
        return () => void watchers.delete(watcher);
      },
      async push(uid, id, doc, at) {
        await request();
        const current = server.docs(uid).get(id);
        if (current && current.at >= at) return current;
        const row = { id, doc, at, saved: clock++ };
        server.docs(uid).set(id, row);
        for (const w of watchers) if (w.uid === uid) w.onDocs([row]);
        return null;
      },
    };
  }
  return Object.assign(server, { connect });
}

let server: ReturnType<typeof createServer>;
beforeEach(() => {
  vi.useFakeTimers({ now: new Date(2027, 0, 4, 12) });
  server = createServer();
});
afterEach(() => vi.useRealTimers());

function device(saved: Docs | null = null, savedMeta: SyncMeta | null = null) {
  let docs = saved;
  let meta = savedMeta;
  const store = createDocStore(
    { load: () => docs, save: (next) => void (docs = next), onExternalChange: () => () => {} },
    SEED,
  );
  const remote = server.connect();
  const sync = createSync({
    store,
    seed: SEED,
    meta: { load: () => meta, save: (next) => void (meta = next) },
    loadRemote: async () => remote,
    readDocs: () => store.getState().docs,
  });
  return { store, sync, docs: () => store.getState().docs, meta: () => meta };
}

const settle = () => vi.advanceTimersByTimeAsync(2_000);

async function signedIn(saved: Docs | null = null, email = 'a@example.com') {
  const d = device(saved);
  await d.sync.signIn(email, 'secret');
  await settle();
  return d;
}

describe('sync', () => {
  it('carries plans, workouts and deletions between devices', async () => {
    const laptop = await signedIn();
    const phone = await signedIn();
    laptop.store.put('plan-1', plan(1, { name: 'Legs' }));
    await settle();
    expect(phone.docs()['plan-1']).toMatchObject({ name: 'Legs' });

    phone.store.put('s-1', session('2027-01-04', 1));
    phone.store.put('plan-1', null);
    await settle();
    expect(laptop.docs()).toHaveProperty('s-1');
    expect(laptop.docs()).not.toHaveProperty('plan-1');
    expect(phone.sync.getState()).toMatchObject({ phase: 'on', waiting: 0 });
  });

  it('keeps logging offline and sends it later', async () => {
    const laptop = await signedIn();
    const phone = await signedIn();
    server.online = false;
    phone.store.put('s-1', session('2027-01-04', 1));
    await settle();
    expect(phone.sync.getState()).toMatchObject({ waiting: 1, problem: 'offline' });
    expect(laptop.docs()).not.toHaveProperty('s-1');
    server.online = true;
    await phone.sync.wake();
    await settle();
    expect(laptop.docs()).toHaveProperty('s-1');
    expect(phone.sync.getState()).toMatchObject({ waiting: 0, problem: undefined });
  });

  it('keeps the latest edit when both devices changed the same thing', async () => {
    const laptop = await signedIn();
    const phone = await signedIn();
    server.online = false;
    phone.store.put('plan-1', plan(1, { name: 'Older' }));
    await settle();
    laptop.store.put('plan-1', plan(1, { name: 'Newer' }));
    await settle();
    server.online = true;
    await laptop.sync.wake();
    await phone.sync.wake();
    await settle();
    expect(phone.docs()['plan-1']).toMatchObject({ name: 'Newer' });
    expect(laptop.docs()['plan-1']).toMatchObject({ name: 'Newer' });
  });

  it('never lets an untouched starting plan replace a real one', async () => {
    const laptop = await signedIn();
    const phone = await signedIn({ 'plan-6': plan(6, { name: 'Mine' }) });
    expect(phone.sync.getState().phase).toBe('on');
    expect(laptop.docs()['plan-6']).toMatchObject({ name: 'Mine' });
    const tablet = await signedIn();
    expect(tablet.docs()['plan-6']).toMatchObject({ name: 'Mine' });
  });

  it.each(['device', 'account'] as const)(
    'asks when copies differ, and keeps the %s',
    async (side) => {
      const laptop = await signedIn({
        profile: profile('Laptop'),
        's-1': session('2027-01-02', 5),
      });
      const phone = await signedIn({ profile: profile('Phone'), 's-2': session('2027-01-03', 6) });
      expect(phone.sync.getState().phase).toBe('choose');
      expect(laptop.docs()).not.toHaveProperty('s-2');

      await phone.sync.choose(side);
      await settle();
      const name = side === 'device' ? 'Phone' : 'Laptop';
      for (const d of [laptop, phone]) {
        expect(d.docs().profile).toMatchObject({ name });
        expect(Object.keys(d.docs())).toEqual(expect.arrayContaining(['s-1', 's-2']));
      }
    },
  );

  it('combines weigh-ins without asking', async () => {
    const laptop = await signedIn({ 'weigh-ins': { k: 'weigh', log: { '2027-01-01': 170 } } });
    await signedIn({ 'weigh-ins': { k: 'weigh', log: { '2027-01-02': 171 } } });
    expect(laptop.docs()['weigh-ins']).toMatchObject({
      log: { '2027-01-01': 170, '2027-01-02': 171 },
    });
  });

  it('clears the device on sign-out, but only once everything is sent', async () => {
    const phone = await signedIn();
    server.online = false;
    phone.store.put('s-1', session('2027-01-04', 1));
    await expect(phone.sync.signOut()).rejects.toThrow('only on this device');
    expect(phone.docs()).toHaveProperty('s-1');

    server.online = true;
    await phone.sync.signOut();
    expect(phone.docs()).toEqual({});
    expect(phone.sync.getState().phase).toBe('out');
    // Clearing the device must not delete anything from the account.
    const again = await signedIn();
    expect(again.docs()).toHaveProperty('s-1');
  });

  it('downloads everything again after an update that reads more kinds of documents', async () => {
    const laptop = await signedIn();
    const phone = await signedIn();
    laptop.store.put('r-2027-01-04', { k: 'rest', date: '2027-01-04' });
    await settle();
    // What an old version would leave: the document skipped, and the cursor past it.
    const old = phone.meta()!;
    delete old.times['r-2027-01-04'];
    const updated = device(
      Object.fromEntries(Object.entries(phone.docs()).filter(([id]) => id !== 'r-2027-01-04')),
      { ...old, format: undefined, cursor: 10 ** 9 },
    );
    await updated.sync.signIn('a@example.com', 'secret');
    await settle();
    expect(updated.docs()).toHaveProperty('r-2027-01-04');
  });

  it('keeps accounts apart', async () => {
    await signedIn({ 's-1': session('2027-01-02', 5) });
    const other = await signedIn(null, 'b@example.com');
    expect(other.docs()).not.toHaveProperty('s-1');
    await expect(other.sync.signIn('a@example.com', 'secret')).rejects.toThrow('b@example.com');
    expect(other.sync.getState().phase).toBe('expired');
    expect([...server.docs('a@example.com').keys()]).toEqual(['s-1']);
  });
});
