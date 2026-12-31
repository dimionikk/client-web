import { requireElement } from './dom.js';
import { getFields, isFormField } from './form-fields.js';
import type { FormField } from './form-fields.js';
import { getNativeMessage } from './messages.js';
import type { DependentMap, RuleMap, ValidationContext, Validator } from './types/validation.js';

export interface FormValidation {
  rules: RuleMap;
  dependents: DependentMap;
  getContext: () => ValidationContext;
}

export interface FieldError {
  field: FormField;
  message: string;
}

const UNKNOWN_VALUE_MESSAGE = 'Невідоме значення. Оберіть або введіть його ще раз';

const CHOICE_TYPES: ReadonlySet<string> = new Set([
  'select-one',
  'select-multiple',
  'radio',
  'checkbox',
  'file',
]);

export function getRules(rules: RuleMap, name: string): readonly Validator[] {
  return rules.get(name) ?? [];
}

export function validateField(
  field: FormField,
  rules: RuleMap,
  context: ValidationContext,
): string {
  field.setCustomValidity('');
  const nativeMessage = getNativeMessage(field);
  if (nativeMessage !== '') {
    return nativeMessage;
  }
  for (const rule of getRules(rules, field.name)) {
    const message = rule(field.value, context);
    if (message !== '') {
      field.setCustomValidity(message);
      return message;
    }
  }
  return '';
}

function isGroupField(field: FormField): boolean {
  return field.type === 'radio';
}

function getErrorOwner(field: FormField): Element {
  const group = isGroupField(field) ? field.closest('fieldset') : null;
  return group ?? field;
}

function getGroupControls(field: FormField): FormField[] {
  return isGroupField(field) && field.form !== null
    ? getFields(field.form).filter((control) => control.name === field.name)
    : [field];
}

function findErrorElement(field: FormField): HTMLParagraphElement {
  return requireElement(`#${getErrorOwner(field).id}-error`, HTMLParagraphElement);
}

export function showFieldError(field: FormField, message: string): void {
  findErrorElement(field).textContent = message;
  getGroupControls(field).forEach((control) => {
    control.setAttribute('aria-invalid', 'true');
  });
}

export function clearFieldError(field: FormField): void {
  findErrorElement(field).textContent = '';
  getGroupControls(field).forEach((control) => {
    control.removeAttribute('aria-invalid');
  });
}

function checkField(field: FormField, rules: RuleMap, context: ValidationContext): string {
  const message = validateField(field, rules, context);
  if (message === '') {
    clearFieldError(field);
  } else {
    showFieldError(field, message);
  }
  return message;
}

function isValidatable(field: FormField): boolean {
  return field.willValidate && field.type !== 'submit';
}

function isChoiceField(field: FormField): boolean {
  return CHOICE_TYPES.has(field.type);
}

function hasShownError(field: FormField): boolean {
  return field.getAttribute('aria-invalid') === 'true';
}

function getValidatableFields(form: HTMLFormElement): FormField[] {
  const names = new Set<string>();
  return getFields(form).filter((field) => {
    if (!isValidatable(field) || names.has(field.name)) {
      return false;
    }
    names.add(field.name);
    return true;
  });
}

export function validateForm(
  form: HTMLFormElement,
  rules: RuleMap,
  context: ValidationContext,
): FieldError[] {
  return getValidatableFields(form)
    .map((field) => ({ field, message: checkField(field, rules, context) }))
    .filter((error) => error.message !== '');
}

export function showUnknownValue(form: HTMLFormElement, name: string): FieldError[] {
  const errors = getValidatableFields(form)
    .filter((field) => field.name === name)
    .map((field) => ({ field, message: UNKNOWN_VALUE_MESSAGE }));
  errors.forEach(({ field, message }) => {
    showFieldError(field, message);
  });
  return errors;
}

export function clearFormErrors(form: HTMLFormElement): void {
  getValidatableFields(form).forEach(clearFieldError);
}

function getFieldLabel(field: FormField): string {
  const label = isGroupField(field)
    ? requireElement('legend', HTMLLegendElement, getErrorOwner(field))
    : field.labels?.[0];
  return label?.textContent.trim() ?? field.name;
}

function createSummaryItem({ field, message }: FieldError): HTMLLIElement {
  const link = document.createElement('a');
  link.href = `#${field.id}`;
  link.textContent = `${getFieldLabel(field)}: ${message}`;
  const item = document.createElement('li');
  item.append(link);
  return item;
}

export function renderErrorSummary(summary: HTMLElement, errors: readonly FieldError[]): void {
  requireElement('.error-summary__title', HTMLHeadingElement, summary).textContent =
    `У формі є помилки: ${String(errors.length)}`;
  requireElement('.error-summary__list', HTMLUListElement, summary).replaceChildren(
    ...errors.map(createSummaryItem),
  );
  summary.hidden = errors.length === 0;
}

function recheckDependents(
  field: FormField,
  validation: FormValidation,
  context: ValidationContext,
): void {
  for (const name of validation.dependents.get(field.name) ?? []) {
    const dependent = field.form?.elements.namedItem(name);
    if (isFormField(dependent) && hasShownError(dependent)) {
      checkField(dependent, validation.rules, context);
    }
  }
}

export function handleInput(target: EventTarget | null, validation: FormValidation): void {
  if (!isFormField(target) || !isValidatable(target)) {
    return;
  }
  const context = validation.getContext();
  if (hasShownError(target)) {
    checkField(target, validation.rules, context);
  }
  recheckDependents(target, validation, context);
}

function isFormAction(target: EventTarget | null, form: HTMLFormElement | null): boolean {
  return (
    target instanceof HTMLButtonElement &&
    target.form === form &&
    (target.type === 'submit' || target.type === 'reset')
  );
}

export function handleFocusOut(
  target: EventTarget | null,
  validation: FormValidation,
  nextFocus: EventTarget | null,
): void {
  if (!isFormField(target) || !isValidatable(target)) {
    return;
  }
  if (isChoiceField(target) || isFormAction(nextFocus, target.form)) {
    return;
  }
  checkField(target, validation.rules, validation.getContext());
}

export function handleChange(target: EventTarget | null, validation: FormValidation): void {
  if (!isFormField(target) || !isValidatable(target) || !isChoiceField(target)) {
    return;
  }
  const context = validation.getContext();
  checkField(target, validation.rules, context);
  recheckDependents(target, validation, context);
}
