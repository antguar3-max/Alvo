import { useState } from 'react';
import { useLocation } from 'react-router';
import { paths } from '@/app/paths';
import { Button, ButtonLink } from '@/components/Button';
import { sync, useSync } from '@/data/sync';
import type { Side } from '@/domain/sync';
import './account.css';
import { syncStatus } from './messages';

/** Shown on every screen when syncing needs a decision. */
export function SyncNotice() {
  const state = useSync();
  const { pathname } = useLocation();
  const [busy, setBusy] = useState(false);

  async function choose(side: Side) {
    setBusy(true);
    await sync.choose(side).finally(() => setBusy(false));
  }

  if (state.phase === 'choose') {
    return (
      <section className="card stack sync-choice" aria-labelledby="choose-title">
        <h2 id="choose-title">Which copy do you want to keep?</h2>
        <p className="muted">
          Some of your plan, profile or settings here are different from your account. Workouts from
          both are kept.
        </p>
        <Button disabled={busy} onClick={() => choose('account')}>
          Keep my account’s copy
        </Button>
        <Button disabled={busy} onClick={() => choose('device')}>
          Keep this device’s copy
        </Button>
        {state.problem && <p role="alert">{syncStatus(state)}</p>}
      </section>
    );
  }
  if (state.phase === 'expired' && pathname !== paths.signIn) {
    return (
      <div className="notice row row-tight row-spread" role="status">
        <span className="small">{syncStatus(state)}</span>
        <ButtonLink to={paths.signIn}>Sign in</ButtonLink>
      </div>
    );
  }
  return null;
}
