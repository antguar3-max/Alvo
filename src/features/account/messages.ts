import { SyncError, type SyncState } from '@/data/syncEngine';
import { pluralize } from '@/domain/format';

const NO_MATCH = 'That email and password don’t match an account.';

const SIGN_IN_ERRORS: Record<string, string> = {
  'auth/invalid-credential': NO_MATCH,
  'auth/user-not-found': NO_MATCH,
  'auth/wrong-password': NO_MATCH,
  'auth/invalid-email': 'Check the email address.',
  'auth/user-disabled': 'This account has been turned off.',
  'auth/email-already-in-use': 'That email already has an account. Sign in instead.',
  'auth/weak-password': 'Use a longer password, at least 6 characters.',
  'auth/password-does-not-meet-requirements': 'Use a stronger password.',
  'auth/network-request-failed': 'Can’t connect. Check your internet and try again.',
  'auth/too-many-requests': 'Too many tries. Wait a few minutes, then try again.',
  'auth/admin-restricted-operation': 'New accounts are turned off.',
  'auth/operation-not-allowed': 'New accounts are turned off.',
};

export function errorMessage(error: unknown): string {
  if (error instanceof SyncError) return error.message;
  const code = String((error as { code?: unknown } | null)?.code ?? '');
  if (SIGN_IN_ERRORS[code]) return SIGN_IN_ERRORS[code];
  return navigator.onLine
    ? 'Something went wrong. Try again.'
    : 'You’re offline. Connect to the internet and try again.';
}

export function syncStatus({ phase, waiting, problem }: SyncState): string {
  const changes = waiting ? `${pluralize(waiting, 'change')} waiting to sync.` : '';
  if (phase === 'expired') return `Signed out. ${changes || 'Sign in to keep syncing.'}`;
  if (problem === 'rules') return `Your database is refusing access. Check its rules. ${changes}`;
  if (problem === 'offline') return changes ? `Offline. ${changes}` : 'Offline.';
  if (problem) return `Can’t sync right now. Trying again soon. ${changes}`;
  if (phase === 'choose') return 'Choose which copy to keep to start syncing.';
  return phase === 'starting' || waiting ? 'Syncing…' : 'Everything is synced.';
}
