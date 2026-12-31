import { useState, type SyntheticEvent } from 'react';
import { useNavigate } from 'react-router';
import { paths } from '@/app/paths';
import { Button } from '@/components/Button';
import { dontOfferSignIn, sync, useSync } from '@/data/sync';
import './account.css';
import { errorMessage } from './messages';

export function SignInPage() {
  const { email: knownEmail } = useSync();
  const navigate = useNavigate();
  const [isNew, setIsNew] = useState(false);
  const [email, setEmail] = useState(knownEmail);
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  function leave() {
    dontOfferSignIn();
    void navigate(paths.home, { replace: true });
  }

  async function attempt(action: () => Promise<void>) {
    setBusy(true);
    setMessage('');
    try {
      await action();
    } catch (error) {
      setMessage(errorMessage(error));
    } finally {
      setBusy(false);
    }
  }

  function submit(event: SyntheticEvent) {
    event.preventDefault();
    void attempt(async () => {
      if (isNew) await sync.signUp(email.trim(), password);
      else await sync.signIn(email.trim(), password);
      leave();
    });
  }

  function resetPassword() {
    if (!email.trim()) {
      setMessage('Enter your email first.');
      return;
    }
    void attempt(async () => {
      await sync.resetPassword(email.trim());
      setMessage('If that email has an account, a reset link is on its way. Check spam too.');
    });
  }

  return (
    <div className="sign-in">
      <header className="page-header">
        <h1>{isNew ? 'Create your account' : 'Sign in to Alvo'}</h1>
        <p className="muted">Your plan and workouts, on every device you use.</p>
      </header>
      <form className="card stack" onSubmit={submit}>
        <label>
          Email
          <input
            type="email"
            name="email"
            autoComplete="username"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </label>
        <label>
          Password
          <input
            type="password"
            name="password"
            autoComplete={isNew ? 'new-password' : 'current-password'}
            minLength={isNew ? 6 : undefined}
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </label>
        {message && <p role="alert">{message}</p>}
        <Button type="submit" variant="primary" disabled={busy}>
          {busy ? 'One moment…' : isNew ? 'Create account' : 'Sign in'}
        </Button>
        {!isNew && (
          <Button variant="ghost" disabled={busy} onClick={resetPassword}>
            Forgot password?
          </Button>
        )}
      </form>
      <div className="stack">
        <Button
          onClick={() => {
            setIsNew(!isNew);
            setMessage('');
          }}
        >
          {isNew ? 'I already have an account' : 'Create an account'}
        </Button>
        <Button variant="ghost" onClick={leave}>
          Use without an account
        </Button>
      </div>
    </div>
  );
}
