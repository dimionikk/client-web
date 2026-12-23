import { requireElement } from './dom.js';
import { formDataToItem } from './form-data.js';
import {
  clearFormErrors,
  renderErrorSummary,
  showUnknownValue,
  validateForm,
} from './form-validation.js';
import type { FieldError, FormValidation } from './form-validation.js';
import { toIsoDate } from './format.js';
import { renderPreview } from './preview.js';
import type { Gadget } from './types/gadget.js';
import { ITEM_DEPENDENTS, createItemRules } from './validators.js';

export interface ItemFormElements {
  form: HTMLFormElement;
  summary: HTMLElement;
  preview: HTMLElement;
}

function getImageField(form: HTMLFormElement): HTMLInputElement {
  return requireElement('[name="image"]', HTMLInputElement, form);
}

export function createItemValidation(
  form: HTMLFormElement,
  items: readonly Gadget[],
  device: Gadget | null,
): FormValidation {
  const titleField = requireElement('[name="title"]', HTMLInputElement, form);
  const imageField = getImageField(form);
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

function showErrors({ summary, preview }: ItemFormElements, errors: readonly FieldError[]): void {
  renderErrorSummary(summary, errors);
  preview.hidden = true;
  summary.focus();
}

export function submitItemForm(
  elements: ItemFormElements,
  validation: FormValidation,
  device: Gadget | null,
): void {
  const { form, summary, preview } = elements;
  const errors = validateForm(form, validation.rules, validation.getContext());
  if (errors.length > 0) {
    showErrors(elements, errors);
    return;
  }

  const result = formDataToItem(new FormData(form), device);
  if (!result.ok) {
    showErrors(elements, showUnknownValue(form, result.field));
    return;
  }

  renderErrorSummary(summary, []);
  const imageFile = getImageField(form).files?.[0] ?? null;
  renderPreview(preview, { id: device?.id ?? null, ...result.item }, imageFile);
  preview.focus();
}

export function resetItemForm({ form, summary, preview }: ItemFormElements): void {
  clearFormErrors(form);
  renderErrorSummary(summary, []);
  preview.hidden = true;
}
