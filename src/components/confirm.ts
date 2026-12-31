import { createContext, useContext } from 'react';

export interface ConfirmOptions {
  title: string;
  body: string;
  confirmLabel: string;
}

export type Confirm = (options: ConfirmOptions) => Promise<boolean>;

export const ConfirmContext = createContext<Confirm>(() => Promise.resolve(false));

/** `if (await confirm({ … }))` runs only if the user agrees. */
export const useConfirm = () => useContext(ConfirmContext);
