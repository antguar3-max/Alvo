import { useSyncExternalStore } from 'react';
import { beepThreeTimes, unlockSound } from './beep';

export type RestState =
  | { status: 'idle' }
  | { status: 'running'; endsAt: number; duration: number; left: number }
  | { status: 'over' };

const MIN_SECONDS = 15;

/** Lives outside React so a rest keeps counting while you look at other screens. */
function createRestTimer() {
  let state: RestState = { status: 'idle' };
  let interval: ReturnType<typeof setInterval> | undefined;
  const listeners = new Set<() => void>();

  function setState(next: RestState) {
    state = next;
    listeners.forEach((listener) => listener());
  }

  function run(endsAt: number, duration: number) {
    const left = Math.ceil((endsAt - Date.now()) / 1000);
    if (left > 0) return setState({ status: 'running', endsAt, duration, left });
    clearInterval(interval);
    setState({ status: 'over' });
    beepThreeTimes();
  }

  function tick() {
    if (state.status !== 'running') return;
    // Counting from the end time stays right after the phone slept.
    if (Math.ceil((state.endsAt - Date.now()) / 1000) !== state.left) {
      run(state.endsAt, state.duration);
    }
  }

  return {
    getState: () => state,
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => void listeners.delete(listener);
    },
    /** Call from a click handler, so the sound at the end is allowed. */
    start(seconds: number) {
      unlockSound();
      clearInterval(interval);
      interval = setInterval(tick, 250);
      run(Date.now() + seconds * 1000, seconds);
    },
    /** Adds or removes time from a running rest. */
    adjust(seconds: number) {
      if (state.status !== 'running') return;
      run(state.endsAt + seconds * 1000, Math.max(MIN_SECONDS, state.duration + seconds));
    },
    stop() {
      clearInterval(interval);
      setState({ status: 'idle' });
    },
    /** Clears the "rest is over" message. A running rest keeps going. */
    dismiss() {
      if (state.status === 'over') setState({ status: 'idle' });
    },
  };
}

export const restTimer = createRestTimer();

export const useRestTimer = () => useSyncExternalStore(restTimer.subscribe, restTimer.getState);
