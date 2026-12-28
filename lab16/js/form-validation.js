import { requireElement } from './dom.js';
import { getFields, isFormField } from './form-fields.js';
import { getNativeMessage } from './messages.js';
const UNKNOWN_VALUE_MESSAGE = 'Невідоме значення. Оберіть або введіть його ще раз';
const CHOICE_TYPES = new Set([
    'select-one', 'select-multiple', 'radio', 'checkbox', 'file',
]);
export function getRules(rules, name) {
    return rules.get(name) ?? [];
}
export function validateField(field, rules, context) {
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
function isGroupField(field) {
    return field.type === 'radio';
}
function getErrorOwner(field) {
    const group = isGroupField(field) ? field.closest('fieldset') : null;
    return group ?? field;
}
function getGroupControls(field) {
    return isGroupField(field) && field.form !== null
        ? getFields(field.form).filter((control) => control.name === field.name)
        : [field];
}
function findErrorElement(field) {
    return requireElement(`#${getErrorOwner(field).id}-error`, HTMLParagraphElement);
}
export function showFieldError(field, message) {
    findErrorElement(field).textContent = message;
    getGroupControls(field).forEach((control) => control.setAttribute('aria-invalid', 'true'));
}
export function clearFieldError(field) {
    findErrorElement(field).textContent = '';
    getGroupControls(field).forEach((control) => control.removeAttribute('aria-invalid'));
}
function checkField(field, rules, context) {
    const message = validateField(field, rules, context);
    if (message === '') {
        clearFieldError(field);
    }
    else {
        showFieldError(field, message);
    }
    return message;
}
function isValidatable(field) {
    return field.willValidate && field.type !== 'submit';
}
function isChoiceField(field) {
    return CHOICE_TYPES.has(field.type);
}
function hasShownError(field) {
    return field.getAttribute('aria-invalid') === 'true';
}
function getValidatableFields(form) {
    const names = new Set();
    return getFields(form).filter((field) => {
        if (!isValidatable(field) || names.has(field.name)) {
            return false;
        }
        names.add(field.name);
        return true;
    });
}
export function validateForm(form, rules, context) {
    return getValidatableFields(form)
        .map((field) => ({ field, message: checkField(field, rules, context) }))
        .filter((error) => error.message !== '');
}
export function showUnknownValue(form, name) {
    const errors = getValidatableFields(form)
        .filter((field) => field.name === name)
        .map((field) => ({ field, message: UNKNOWN_VALUE_MESSAGE }));
    errors.forEach(({ field, message }) => showFieldError(field, message));
    return errors;
}
export function clearFormErrors(form) {
    getValidatableFields(form).forEach(clearFieldError);
}
function getFieldLabel(field) {
    const label = isGroupField(field)
        ? requireElement('legend', HTMLLegendElement, getErrorOwner(field))
        : field.labels?.[0];
    return label?.textContent.trim() ?? field.name;
}
function createSummaryItem({ field, message }) {
    const link = document.createElement('a');
    link.href = `#${field.id}`;
    link.textContent = `${getFieldLabel(field)}: ${message}`;
    const item = document.createElement('li');
    item.append(link);
    return item;
}
export function renderErrorSummary(summary, errors) {
    requireElement('.error-summary__title', HTMLHeadingElement, summary)
        .textContent = `У формі є помилки: ${errors.length}`;
    requireElement('.error-summary__list', HTMLUListElement, summary)
        .replaceChildren(...errors.map(createSummaryItem));
    summary.hidden = errors.length === 0;
}
function recheckDependents(field, validation, context) {
    for (const name of validation.dependents.get(field.name) ?? []) {
        const dependent = field.form?.elements.namedItem(name);
        if (isFormField(dependent) && hasShownError(dependent)) {
            checkField(dependent, validation.rules, context);
        }
    }
}
export function handleInput(target, validation) {
    if (!isFormField(target) || !isValidatable(target)) {
        return;
    }
    const context = validation.getContext();
    if (hasShownError(target)) {
        checkField(target, validation.rules, context);
    }
    recheckDependents(target, validation, context);
}
function isFormAction(target, form) {
    return target instanceof HTMLButtonElement
        && target.form === form
        && (target.type === 'submit' || target.type === 'reset');
}
export function handleFocusOut(target, validation, nextFocus) {
    if (!isFormField(target) || !isValidatable(target)) {
        return;
    }
    if (isChoiceField(target) || isFormAction(nextFocus, target.form)) {
        return;
    }
    checkField(target, validation.rules, validation.getContext());
}
export function handleChange(target, validation) {
    if (!isFormField(target) || !isValidatable(target) || !isChoiceField(target)) {
        return;
    }
    const context = validation.getContext();
    checkField(target, validation.rules, context);
    recheckDependents(target, validation, context);
}
//# sourceMappingURL=form-validation.js.map