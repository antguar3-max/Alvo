import {
  joinAccount,
  markPending,
  markSent,
  mergeRemote,
  newMeta,
  updateFormat,
  type RemoteDoc,
  type Side,
  type SyncMeta,
} from '@/domain/sync';
import type { Docs } from '@/domain/types';
import type { DocStore } from './docStore';
import type { Remote, User } from './remote';

export type Problem = 'offline' | 'rules' | 'unknown';

export interface SyncState {
  /**
   * out: no account on this device. starting: signed in, not combined with the account yet.
   * choose: this device and the account differ, so ask. on: syncing. expired: the sign-in
   * ended by itself, and changes wait here until the next one.
   */
  phase: 'out' | 'starting' | 'choose' | 'on' | 'expired';
  email: string;
  /** Changes not sent yet. */
  waiting: number;
  problem?: Problem;
}

export interface MetaStorage {
  load(): SyncMeta | null;
  save(meta: SyncMeta | null): void;
}

interface Options {
  store: DocStore;
  seed: Docs;
  meta: MetaStorage;
  /** Loaded only once an account is involved, because it is large. */
  loadRemote: () => Promise<Remote>;
  /** The saved documents, which another tab may have changed a moment ago. */
  readDocs: () => Docs;
}

/** An error whose message is fit to show the user. */
export class SyncError extends Error {}

const SEND_DELAY = 800;
const RETRY_DELAY = 30_000;
const PUSHES_AT_ONCE = 10;
/** The server's clock isn't exact, so look back a little further than the last download. */
const OVERLAP = 5 * 60_000;

function problemOf(error: unknown): Problem {
  const code = String((error as { code?: unknown } | null)?.code ?? '');
  if (code.endsWith('permission-denied')) return 'rules';
  if (code.endsWith('unavailable') || code.endsWith('network-request-failed')) return 'offline';
  return navigator.onLine ? 'unknown' : 'offline';
}

/**
 * Keeps this device and an account the same. Everything is saved on the device first, so the
 * app never waits for the network, and changes are sent when there is a connection.
 */
export function createSync({ store, seed, meta: metaStorage, loadRemote, readDocs }: Options) {
  const saved = metaStorage.load();
  let state: SyncState = {
    phase: saved ? (saved.joined ? 'on' : 'starting') : 'out',
    email: saved?.email ?? '',
    waiting: Object.keys(saved?.pending ?? {}).length,
  };
  const listeners = new Set<() => void>();

  let remote: Promise<Remote> | undefined;
  let user: User | null = null;
  let connecting: Promise<void> | undefined;
  let sending: Promise<void> | undefined;
  let stopWatching: (() => void) | undefined;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let signingOut = false;

  function setState(change: Partial<SyncState>) {
    const waiting = Object.keys(metaStorage.load()?.pending ?? {}).length;
    state = { ...state, waiting, ...change };
    listeners.forEach((listener) => listener());
  }

  function getRemote() {
    remote ??= loadRemote().then(
      (loaded) => {
        loaded.onUser(handleUser);
        return loaded;
      },
      (error) => {
        // Offline before it was ever downloaded. Try again next time.
        remote = undefined;
        throw error;
      },
    );
    return remote;
  }

  /** This account's record, or null if the device has since left it. */
  function currentMeta() {
    const meta = metaStorage.load();
    return meta && user && meta.uid === user.uid ? meta : null;
  }

  function handleUser(next: User | null) {
    if (signingOut) return;
    if (next) {
      connect(next).catch(() => {});
      return;
    }
    user = null;
    stop();
    const meta = metaStorage.load();
    if (meta?.joined) {
      setState({ phase: 'expired', problem: undefined });
    } else {
      if (meta) metaStorage.save(null);
      setState({ phase: 'out', email: '', problem: undefined });
    }
  }

  function stop() {
    stopWatching?.();
    stopWatching = undefined;
    clearTimeout(timer);
  }

  function sendIn(delay: number) {
    clearTimeout(timer);
    timer = setTimeout(() => void wake(), delay);
  }

  function connect(next: User): Promise<void> {
    connecting ??= start(next).finally(() => {
      connecting = undefined;
    });
    return connecting;
  }

  async function start(next: User) {
    const known = metaStorage.load();
    if (known && known.uid !== next.uid) {
      signingOut = true;
      await (await getRemote()).signOut().finally(() => {
        signingOut = false;
      });
      handleUser(null);
      throw new SyncError(
        `This device still has changes for ${known.email}. Sign in to that account, then sign out of it first.`,
      );
    }
    user = next;
    metaStorage.save(known ? updateFormat(known) : newMeta(next.uid, next.email));
    if (known?.joined) {
      setState({ phase: 'on', email: next.email, problem: undefined });
      run();
    } else {
      setState({ phase: 'starting', email: next.email, problem: undefined });
      await join();
    }
  }

  async function join(prefer?: Side) {
    const uid = user?.uid;
    if (!uid) return;
    let rows: RemoteDoc[];
    try {
      rows = await (await getRemote()).fetchAll(uid);
    } catch (error) {
      setState({ problem: problemOf(error) });
      sendIn(RETRY_DELAY);
      return;
    }
    const meta = currentMeta();
    if (!meta) return;
    const result = joinAccount(meta, readDocs(), seed, rows, Date.now(), prefer);
    if (result.conflicts.length) {
      setState({ phase: 'choose', problem: undefined });
      return;
    }
    store.receive(result.changes);
    metaStorage.save(result.meta);
    setState({ phase: 'on', problem: undefined });
    run();
  }

  function run() {
    void watch();
    void send();
  }

  async function watch() {
    const meta = currentMeta();
    if (!meta || stopWatching) return;
    const { uid } = meta;
    // Claimed before the wait, so two calls can't both start watching.
    let stopped = false;
    let unsubscribe = () => {};
    const stopThis = () => {
      stopped = true;
      unsubscribe();
    };
    stopWatching = stopThis;
    const loaded = await getRemote();
    if (stopped) return;
    unsubscribe = loaded.watch(uid, Math.max(0, meta.cursor - OVERLAP), receive, (error) => {
      if (stopWatching === stopThis) stopWatching = undefined;
      setState({ problem: problemOf(error) });
      sendIn(RETRY_DELAY);
    });
  }

  function receive(rows: RemoteDoc[]) {
    const meta = currentMeta();
    if (!meta?.joined) return;
    const merged = mergeRemote(meta, rows);
    store.receive(merged.changes);
    // If this device couldn't save them, they need downloading again.
    if (!store.getState().saveFailed) metaStorage.save(merged.meta);
    setState({});
  }

  function send(): Promise<void> {
    sending ??= sendAll().finally(() => {
      sending = undefined;
    });
    return sending;
  }

  async function sendAll() {
    for (;;) {
      const meta = currentMeta();
      const batch = Object.entries(meta?.pending ?? {}).slice(0, PUSHES_AT_ONCE);
      if (!meta?.joined || !batch.length) break;
      if (!navigator.onLine) {
        setState({ problem: 'offline' });
        return;
      }
      const docs = readDocs();
      try {
        const loaded = await getRemote();
        const results = await Promise.allSettled(
          batch.map(async ([id, at]) => {
            const newer = await loaded.push(meta.uid, id, docs[id] ?? null, at);
            const now = currentMeta();
            if (!now) return;
            if (newer) receive([newer]);
            else metaStorage.save(markSent(now, id, at));
          }),
        );
        const failed = results.find((r) => r.status === 'rejected');
        if (failed) throw failed.reason;
      } catch (error) {
        setState({ problem: problemOf(error) });
        sendIn(RETRY_DELAY);
        return;
      }
    }
    setState({ problem: undefined });
  }

  /** Tries whatever is unfinished. Called when the app is opened or back online. */
  async function wake() {
    if (state.phase === 'out' || state.phase === 'choose') return;
    try {
      await getRemote();
    } catch (error) {
      setState({ problem: problemOf(error) });
      sendIn(RETRY_DELAY);
      return;
    }
    if (!user) return;
    if (state.phase === 'starting') await connect(user).catch(() => {});
    else if (state.phase === 'on') run();
  }

  store.onWrite((ids) => {
    const meta = metaStorage.load();
    if (!meta?.joined) return;
    metaStorage.save(markPending(meta, ids, Date.now()));
    setState({});
    if (user) sendIn(SEND_DELAY);
  });

  return {
    getState: () => state,
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => void listeners.delete(listener);
    },
    wake,
    async signIn(email: string, password: string) {
      await connect(await (await getRemote()).signIn(email, password));
    },
    async signUp(email: string, password: string) {
      if (metaStorage.load()) {
        throw new SyncError('This device already has an account. Sign in to it instead.');
      }
      await connect(await (await getRemote()).signUp(email, password));
    },
    async resetPassword(email: string) {
      await (await getRemote()).resetPassword(email);
    },
    /** Settles what to keep when this device and the account differ. */
    choose: (keep: Side) => join(keep),
    /** Signs out and clears this device, once the account has everything. */
    async signOut() {
      const loaded = await getRemote();
      const joined = currentMeta()?.joined;
      if (joined) {
        await send();
        // Again, for anything that changed while the last batch was on its way.
        await send();
        if (Object.keys(currentMeta()?.pending ?? {}).length) {
          throw new SyncError(
            'Some changes are only on this device. Connect to the internet, then try again.',
          );
        }
      }
      signingOut = true;
      try {
        await loaded.signOut();
        stop();
        user = null;
        metaStorage.save(null);
        if (joined) {
          store.receive(Object.fromEntries(Object.keys(readDocs()).map((id) => [id, null])));
        }
        setState({ phase: 'out', email: '', problem: undefined });
      } finally {
        signingOut = false;
      }
    },
  };
}

export type Sync = ReturnType<typeof createSync>;
