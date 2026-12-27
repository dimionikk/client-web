import { describeError } from './load-state.js';

export interface OperationView {
  form: HTMLFormElement;
  saveStatus: HTMLElement;
}

export function setPending(form: HTMLFormElement, isPending: boolean): void {
  form.setAttribute('aria-busy', String(isPending));
  for (const button of form.querySelectorAll('button')) {
    button.disabled = isPending;
  }
}

export async function runOperation(
  { form, saveStatus }: OperationView,
  pendingText: string,
  operation: () => Promise<string>,
): Promise<void> {
  setPending(form, true);
  saveStatus.textContent = pendingText;
  try {
    saveStatus.textContent = await operation();
  } catch (error) {
    saveStatus.textContent = describeError(error).message;
    console.error(error);
  } finally {
    setPending(form, false);
  }
}
