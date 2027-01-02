import type { Doc, Docs } from './types';

/** One document as the account holds it. A null `doc` was deleted. */
export interface RemoteDoc {
  id: string;
  doc: Doc | null;
  /** When it was edited, by the clock of the device that edited it. The latest edit wins. */
  at: number;
  /** When the server stored it. */
  saved: number;
}

/**
 * Raise this when the app learns a new kind of document. An older version skips what it can't
 * read, so after updating, a device downloads everything once to pick up what it skipped.
 */
export const FORMAT = 3;

/** What this device remembers about its account. */
export interface SyncMeta {
  uid: string;
  email: string;
  /** False until this device's data has been combined with the account's. */
  joined: boolean;
  /** Edit time of the version of each document the account also has. */
  times: Record<string, number>;
  /** Edit time of each change still to be sent. */
  pending: Record<string, number>;
  /** Latest `saved` seen, so only newer documents are downloaded. */
  cursor: number;
  /** The FORMAT this device last synced with. */
  format?: number;
}

export type Changes = Record<string, Doc | null>;
export type Side = 'device' | 'account';

export const newMeta = (uid: string, email: string): SyncMeta => ({
  uid,
  email,
  joined: false,
  times: {},
  pending: {},
  cursor: 0,
  format: FORMAT,
});

export const updateFormat = (meta: SyncMeta): SyncMeta =>
  meta.format === FORMAT ? meta : { ...meta, cursor: 0, format: FORMAT };

/** The starting plan is older than anything a person entered. */
const SEED_TIME = 0;

function sorted(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(sorted);
  if (typeof value !== 'object' || value === null) return value;
  return Object.fromEntries(
    Object.entries(value)
      .sort(([a], [b]) => (a < b ? -1 : 1))
      .map(([key, v]) => [key, sorted(v)]),
  );
}

const isSame = (a: unknown, b: unknown) => JSON.stringify(sorted(a)) === JSON.stringify(sorted(b));

const latest = (cursor: number, remote: RemoteDoc[]) =>
  remote.reduce((max, r) => Math.max(max, r.saved), cursor);

/** Notes that these documents changed here. */
export function markPending(meta: SyncMeta, ids: string[], now: number): SyncMeta {
  const pending = { ...meta.pending };
  for (const id of ids) {
    // Later than any version seen, even if this device's clock is behind.
    pending[id] = Math.max(now, (meta.times[id] ?? 0) + 1, (pending[id] ?? 0) + 1);
  }
  return { ...meta, pending };
}

/** Notes that the account now has the version edited at `at`. */
export function markSent(meta: SyncMeta, id: string, at: number): SyncMeta {
  const pending = { ...meta.pending };
  if (pending[id] === at) delete pending[id];
  return { ...meta, pending, times: { ...meta.times, [id]: at } };
}

/** Takes in documents from the account, skipping any that changed here more recently. */
export function mergeRemote(meta: SyncMeta, remote: RemoteDoc[]) {
  const changes: Changes = {};
  const times = { ...meta.times };
  const pending = { ...meta.pending };
  for (const { id, doc, at } of remote) {
    const waiting = pending[id];
    if (waiting !== undefined && waiting > at) continue;
    if (at <= (times[id] ?? -1)) continue;
    changes[id] = doc;
    times[id] = at;
    delete pending[id];
  }
  return { changes, meta: { ...meta, times, pending, cursor: latest(meta.cursor, remote) } };
}

/**
 * Combines a device's data with an account the first time they meet. Nothing is dropped
 * silently: documents that differ are listed in `conflicts` until `prefer` says which to keep.
 */
export function joinAccount(
  start: SyncMeta,
  docs: Docs,
  seed: Docs,
  remote: RemoteDoc[],
  now: number,
  prefer?: Side,
) {
  const inAccount = new Map(remote.map((r) => [r.id, r]));
  const changes: Changes = {};
  const conflicts: string[] = [];
  const times: Record<string, number> = Object.fromEntries(remote.map((r) => [r.id, r.at]));
  const pending: Record<string, number> = {};

  for (const [id, doc] of Object.entries(docs)) {
    const theirs = inAccount.get(id);
    const isSeed = isSame(doc, seed[id]);
    if (!theirs) {
      pending[id] = isSeed ? SEED_TIME : now;
    } else if (isSame(theirs.doc, doc)) {
      // Already the same.
    } else if (isSeed) {
      changes[id] = theirs.doc;
    } else if (theirs.at === SEED_TIME || !theirs.doc) {
      pending[id] = now;
    } else if (doc.k === 'weigh' && theirs.doc.k === 'weigh') {
      changes[id] = { k: 'weigh', log: { ...theirs.doc.log, ...doc.log } };
      pending[id] = now;
    } else if (prefer === 'device') {
      pending[id] = Math.max(now, theirs.at + 1);
    } else if (prefer === 'account') {
      changes[id] = theirs.doc;
    } else {
      conflicts.push(id);
    }
  }
  for (const { id, doc } of remote) if (doc && !(id in docs)) changes[id] = doc;

  const meta: SyncMeta = { ...start, joined: true, times, pending, cursor: latest(0, remote) };
  return { changes, conflicts, meta };
}
