import { useCallback, useRef, useState, type ReactNode } from 'react';
import { Button } from './Button';
import { ConfirmContext, type Confirm, type ConfirmOptions } from './confirm';

export function ConfirmProvider({ children }: { children: ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const answer = useRef<(agreed: boolean) => void>(undefined);
  const [options, setOptions] = useState<ConfirmOptions>();

  const confirm = useCallback<Confirm>((next) => {
    answer.current?.(false);
    setOptions(next);
    if (!dialog.current?.open) dialog.current?.showModal();
    return new Promise((resolve) => {
      answer.current = resolve;
    });
  }, []);

  function settle(agreed: boolean) {
    answer.current?.(agreed);
    answer.current = undefined;
    dialog.current?.close();
  }

  return (
    <ConfirmContext value={confirm}>
      {children}
      <dialog
        ref={dialog}
        aria-labelledby="confirm-title"
        onClose={() => !dialog.current?.open && settle(false)}
      >
        <h2 id="confirm-title">{options?.title}</h2>
        <p className="muted">{options?.body}</p>
        <div className="row">
          <Button onClick={() => settle(false)}>Cancel</Button>
          <Button variant="primary" onClick={() => settle(true)}>
            {options?.confirmLabel}
          </Button>
        </div>
      </dialog>
    </ConfirmContext>
  );
}
