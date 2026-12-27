import { requireElement } from './dom.js';
import { fillForm, formDataToItem } from './form-data.js';
import { runOperation } from './form-state.js';
import type { OperationView } from './form-state.js';
import {
  clearFormErrors,
  handleChange,
  handleFocusOut,
  handleInput,
  renderErrorSummary,
  showUnknownValue,
  validateForm,
} from './form-validation.js';
import type { FieldError, FormValidation } from './form-validation.js';
import { toIsoDate } from './format.js';
import type { Gadget, NewGadget } from './types/gadget.js';
import { ITEM_DEPENDENTS, createItemRules } from './validators.js';

export interface ItemFormElements extends OperationView {
  summary: HTMLElement;
}

export type SaveItem = (item: NewGadget) => Promise<string>;

const SAVING_TEXT = 'Збереження…';

function createItemValidation(
  form: HTMLFormElement,
  items: readonly Gadget[],
  device: Gadget | null,
): FormValidation {
  const titleField = requireElement('[name="title"]', HTMLInputElement, form);
  const imageField = requireElement('[name="image"]', HTMLInputElement, form);
  return {
    rules: createItemRules({ titleMinLength: titleField.minLength }),
    dependents: ITEM_DEPENDENTS,
    getContext: () => ({
      items,
      currentId: device?.id ?? null,
      today: toIsoDate(new Date()),
      image: imageField.value,
      currentImage: device?.image ?? null,
    }),
  };
}

function showErrors(summary: HTMLElement, errors: readonly FieldError[]): void {
  renderErrorSummary(summary, errors);
  summary.focus();
}

function readItemForm(
  { form, summary }: ItemFormElements,
  validation: FormValidation,
  device: Gadget | null,
): NewGadget | null {
  const errors = validateForm(form, validation.rules, validation.getContext());
  if (errors.length > 0) {
    showErrors(summary, errors);
    return null;
  }
  const result = formDataToItem(new FormData(form), device);
  if (!result.ok) {
    showErrors(summary, showUnknownValue(form, result.field));
    return null;
  }
  renderErrorSummary(summary, []);
  return result.item;
}

export function connectItemForm(
  elements: ItemFormElements,
  items: readonly Gadget[],
  device: Gadget | null,
  save: SaveItem,
): void {
  const { form, summary, saveStatus } = elements;
  const validation = createItemValidation(form, items, device);

  form.noValidate = true;
  if (device !== null) {
    fillForm(form, device);
  }

  form.addEventListener('input', (event) => handleInput(event.target, validation));
  form.addEventListener('focusout', (event) => handleFocusOut(event.target, validation, event.relatedTarget));
  form.addEventListener('change', (event) => handleChange(event.target, validation));

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    saveStatus.textContent = '';
    const item = readItemForm(elements, validation, device);
    if (item !== null) {
      void runOperation(elements, SAVING_TEXT, () => save(item));
    }
  });

  form.addEventListener('reset', (event) => {
    if (device !== null) {
      event.preventDefault();
      fillForm(form, device);
    }
    clearFormErrors(form);
    renderErrorSummary(summary, []);
    saveStatus.textContent = '';
  });
}
