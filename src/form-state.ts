import { requireElement } from './dom.js';
import { isFormField } from './form-fields.js';
import { describeError } from './load-state.js';
import type { Gadget } from './types/gadget.js';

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

function returnFocus(element: Element | null): void {
  if (document.activeElement === document.body && element instanceof HTMLElement) {
    element.focus();
  }
}

export async function runOperation(
  { form, saveStatus }: OperationView,
  pendingText: string,
  operation: () => Promise<string>,
): Promise<void> {
  const focused = document.activeElement;
  let result: string;
  setPending(form, true);
  saveStatus.textContent = pendingText;
  try {
    result = await operation();
  } catch (error) {
    result = describeError(error).message;
    console.error(error);
  }
  setPending(form, false);
  returnFocus(focused);
  saveStatus.textContent = result;
}

function toFieldValues(item: Gadget): ReadonlyMap<string, string> {
  return new Map([
    ['id', item.id],
    ['title', item.title],
    ['model', item.model],
    ['category', item.category],
    ['price', String(item.price)],
    ['releaseYear', String(item.releaseYear)],
    ['addedAt', item.addedAt],
    ['image', ''],
    ['imageAlt', item.imageAlt ?? ''],
    ['specs', item.specs],
    ['description', item.description ?? ''],
  ]);
}

export function fillItemForm(form: HTMLFormElement, item: Gadget): void {
  for (const [name, value] of toFieldValues(item)) {
    const field = form.elements.namedItem(name);
    if (field instanceof RadioNodeList || isFormField(field)) {
      field.value = value;
    }
  }
  requireElement('[name="inStock"]', HTMLInputElement, form).checked = item.inStock;
}
