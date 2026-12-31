import { useRef, useState, type ChangeEvent } from 'react';
import { Button } from '@/components/Button';
import { useConfirm } from '@/components/confirm';
import { store } from '@/data/store';
import { useSync } from '@/data/sync';
import { parseBackup, serializeBackup } from '@/domain/backup';
import { toDateKey } from '@/domain/dates';
import type { Docs } from '@/domain/types';

function download(name: string, text: string) {
  const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

export function BackupSection() {
  const confirm = useConfirm();
  const signedIn = useSync().phase !== 'out';
  const fileInput = useRef<HTMLInputElement>(null);
  const [message, setMessage] = useState('');

  async function importFile(event: ChangeEvent<HTMLInputElement>) {
    const input = event.target;
    const file = input.files?.[0];
    if (!file) return;
    const text = await file.text();
    // Lets the same file be picked again.
    input.value = '';

    let docs: Docs;
    try {
      docs = parseBackup(text);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "That file can't be read.");
      return;
    }
    const agreed = await confirm({
      title: 'Import this backup?',
      body: 'Its plan days, profile and settings replace the ones here. Workouts already on this device stay.',
      confirmLabel: 'Import',
    });
    if (!agreed) return;
    store.putAll(docs);
    setMessage('Backup imported.');
  }

  return (
    <section className="card">
      <h2>Backup</h2>
      <p className="muted section-note">
        {signedIn
          ? 'Your account has a copy of everything. Export one of your own if you like.'
          : 'Everything is saved in this browser only. Sign in, or export a copy to keep it safe.'}
      </p>
      <div className="row">
        <Button
          onClick={() =>
            download(
              `fitapp-backup-${toDateKey(new Date())}.json`,
              serializeBackup(store.getState().docs),
            )
          }
        >
          Export
        </Button>
        <Button onClick={() => fileInput.current?.click()}>Import</Button>
      </div>
      <input
        ref={fileInput}
        type="file"
        accept="application/json,.json"
        aria-label="Backup file"
        hidden
        onChange={importFile}
      />
      {message && (
        <p className="backup-message" role="status">
          {message}
        </p>
      )}
    </section>
  );
}
