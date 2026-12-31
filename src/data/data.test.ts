import { beforeEach, describe, expect, it, vi } from 'vitest';
import { plan } from '@/test/builders';
import { createDocStore } from './docStore';
import { localDocStorage, type DocStorage } from './storage';

beforeEach(() => localStorage.clear());

describe('doc store', () => {
  it('uses the seed only when nothing was saved', () => {
    const seed = { 'plan-0': plan(0) };
    expect(createDocStore(localDocStorage, seed).getState().docs).toEqual(seed);
    localStorage.setItem('tw', '{}');
    expect(createDocStore(localDocStorage, seed).getState().docs).toEqual({});
  });

  it('saves and deletes, and tells listeners', () => {
    const store = createDocStore(localDocStorage);
    const listener = vi.fn();
    store.subscribe(listener);
    store.put('plan-1', plan(1));
    expect(createDocStore(localDocStorage).getState().docs).toEqual({ 'plan-1': plan(1) });
    store.put('plan-1', null);
    expect(localDocStorage.load()).toEqual({});
    expect(listener).toHaveBeenCalledTimes(2);
  });

  it('keeps working and says so when saving fails', () => {
    const blocked: DocStorage = {
      load: () => null,
      save() {
        throw new Error('full');
      },
      onExternalChange: () => () => {},
    };
    const store = createDocStore(blocked);
    store.put('plan-1', plan(1));
    expect(store.getState()).toMatchObject({ saveFailed: true, docs: { 'plan-1': {} } });
  });

  it('picks up changes from another tab', () => {
    const store = createDocStore(localDocStorage);
    localStorage.setItem('tw', JSON.stringify({ 'plan-2': plan(2) }));
    dispatchEvent(new StorageEvent('storage', { key: 'tw' }));
    expect(store.getState().docs).toHaveProperty('plan-2');
  });

  it('sets unreadable data aside instead of losing it', () => {
    localStorage.setItem('tw', '{broken');
    expect(localDocStorage.load()).toBeNull();
    expect(localStorage.getItem('tw-unreadable')).toBe('{broken');
  });
});
