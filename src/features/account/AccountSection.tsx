import { useState } from 'react';
import { paths } from '@/app/paths';
import { Button, ButtonLink } from '@/components/Button';
import { useConfirm } from '@/components/confirm';
import { sync, useSync } from '@/data/sync';
import { restTimer } from '@/features/workout/restTimer';
import './account.css';
import { errorMessage, syncStatus } from './messages';

export function AccountSection() {
  const state = useSync();
  const confirm = useConfirm();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function signOut() {
    const agreed = await confirm({
      title: 'Sign out?',
      body: 'Your data stays in your account and is removed from this device. Sign in again to get it back.',
      confirmLabel: 'Sign out',
    });
    if (!agreed) return;
    setBusy(true);
    setError('');
    try {
      await sync.signOut();
      restTimer.stop();
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  }

  const signedOut = state.phase === 'out' || state.phase === 'expired';
  return (
    <section className="card">
      <h2>Account</h2>
      {state.phase === 'out' ? (
        <p className="muted section-note">
          Sign in to keep your workouts safe and see them on every device.
        </p>
      ) : (
        <p className="section-note account-email">
          {state.email}
          <br />
          <span className="muted" role="status">
            {syncStatus(state)}
          </span>
        </p>
      )}
      {signedOut ? (
        <ButtonLink variant="primary" to={paths.signIn}>
          Sign in
        </ButtonLink>
      ) : (
        <Button disabled={busy} onClick={signOut}>
          Sign out
        </Button>
      )}
      {error && (
        <p className="backup-message" role="alert">
          {error}
        </p>
      )}
    </section>
  );
}
