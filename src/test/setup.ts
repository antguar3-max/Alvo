import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';

afterEach(cleanup);

// jsdom has no layout or modal dialogs.
// Chrome returns a promise from scrollTo, which must not reach React as an effect cleanup.
window.scrollTo = (() => Promise.resolve()) as unknown as typeof window.scrollTo;
HTMLDialogElement.prototype.showModal ??= function (this: HTMLDialogElement) {
  this.open = true;
};
HTMLDialogElement.prototype.close ??= function (this: HTMLDialogElement) {
  if (!this.open) return;
  this.open = false;
  this.dispatchEvent(new Event('close'));
};
