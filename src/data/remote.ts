import type { RemoteDoc } from '@/domain/sync';
import type { Doc } from '@/domain/types';

export interface User {
  uid: string;
  email: string;
}

/** The account service. `firebase.ts` is the real one, and tests use one in memory. */
export interface Remote {
  /** Calls back with who is signed in, now and on every change. */
  onUser(callback: (user: User | null) => void): () => void;
  signIn(email: string, password: string): Promise<User>;
  signUp(email: string, password: string): Promise<User>;
  resetPassword(email: string): Promise<void>;
  signOut(): Promise<void>;
  fetchAll(uid: string): Promise<RemoteDoc[]>;
  /** Calls back with documents stored after `since`, then with each new change. */
  watch(
    uid: string,
    since: number,
    onDocs: (docs: RemoteDoc[]) => void,
    onError: (error: unknown) => void,
  ): () => void;
  /** Stores a document, unless the account has a version at least as new: then returns that. */
  push(uid: string, id: string, doc: Doc | null, at: number): Promise<RemoteDoc | null>;
}
