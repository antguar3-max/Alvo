import { initializeApp } from 'firebase/app';
import {
  browserLocalPersistence,
  connectAuthEmulator,
  createUserWithEmailAndPassword,
  indexedDBLocalPersistence,
  initializeAuth,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  type User as FirebaseUser,
} from 'firebase/auth';
import {
  collection,
  connectFirestoreEmulator,
  doc as docRef,
  getDocsFromServer,
  getFirestore,
  onSnapshot,
  query,
  runTransaction,
  serverTimestamp,
  Timestamp,
  where,
  type DocumentData,
} from 'firebase/firestore';
import { isDoc } from '@/domain/backup';
import type { RemoteDoc } from '@/domain/sync';
import type { Doc } from '@/domain/types';
import { firebaseConfig } from './firebaseConfig';
import type { Remote, User } from './remote';

/*
 * Each document is stored at users/<uid>/docs/<id> as { body, at, saved }. `body` is JSON
 * text, or null once deleted, so other devices find out about the deletion.
 */

const app = initializeApp(firebaseConfig);
const auth = initializeAuth(app, {
  persistence: [indexedDBLocalPersistence, browserLocalPersistence],
});
const db = getFirestore(app);

if (import.meta.env.VITE_FIREBASE_EMULATOR) {
  connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true });
  connectFirestoreEmulator(db, '127.0.0.1', 8080);
}

const docsOf = (uid: string) => collection(db, 'users', uid, 'docs');

const toUser = (user: FirebaseUser): User => ({ uid: user.uid, email: user.email ?? '' });

/** undefined if this version of the app can't read it. */
function toRemoteDoc(id: string, data: DocumentData): RemoteDoc | undefined {
  const saved = data.saved instanceof Timestamp ? data.saved.toMillis() : 0;
  if (!Number.isFinite(data.at)) return undefined;
  if (data.body === null) return { id, doc: null, at: data.at, saved };
  try {
    const doc: unknown = JSON.parse(data.body);
    return isDoc(id, doc) ? { id, doc: doc as Doc, at: data.at, saved } : undefined;
  } catch {
    return undefined;
  }
}

const isReadable = (doc: RemoteDoc | undefined) => doc !== undefined;

export const firebaseRemote: Remote = {
  onUser: (callback) => onAuthStateChanged(auth, (user) => callback(user && toUser(user))),
  signIn: async (email, password) =>
    toUser((await signInWithEmailAndPassword(auth, email, password)).user),
  signUp: async (email, password) =>
    toUser((await createUserWithEmailAndPassword(auth, email, password)).user),
  resetPassword: (email) => sendPasswordResetEmail(auth, email),
  signOut: () => signOut(auth),

  async fetchAll(uid) {
    const { docs } = await getDocsFromServer(docsOf(uid));
    return docs.map((d) => toRemoteDoc(d.id, d.data())).filter(isReadable);
  },

  watch: (uid, since, onDocs, onError) =>
    onSnapshot(
      query(docsOf(uid), where('saved', '>', Timestamp.fromMillis(since))),
      (snapshot) => {
        const docs = snapshot
          .docChanges()
          .filter((change) => change.type !== 'removed')
          .map(({ doc }) => toRemoteDoc(doc.id, doc.data()))
          .filter(isReadable);
        if (docs.length) onDocs(docs);
      },
      onError,
    ),

  push: (uid, id, doc, at) =>
    runTransaction(db, async (transaction) => {
      const ref = docRef(docsOf(uid), id);
      const current = (await transaction.get(ref)).data();
      if (current && current.at >= at) return toRemoteDoc(id, current) ?? null;
      transaction.set(ref, { body: doc && JSON.stringify(doc), at, saved: serverTimestamp() });
      return null;
    }),
};
