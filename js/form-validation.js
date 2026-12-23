import { requireElement } from './dom.js';
import { getNativeMessage } from './messages.js';
export function validateField(field, rules, context) {
    field.setCustomValidity('');
    const nativeMessage = getNativeMessage(field);
    if (nativeMessage !== '') {
        return nativeMessage;
    }
    const fieldRules = rules[field.name] ?? [];
    for (const rule of fieldRules) {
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
    return isGroupField(field) ? field.closest('fieldset') : field;
}
function getGroupControls(field) {
    return isGroupField(field) ? Array.from(field.form.elements.namedItem(field.name)) : [field];
}
function findErrorElement(field) {
    return requireElement(`#${getErrorOwner(field).id}-error`, HTMLParagraphElement, field.form);
}
export function showFieldError(field, message) {
    findErrorElement(field).textContent = message;
    getGroupControls(field).forEach((control) => control.setAttribute('aria-invalid', 'true'));
}
export function clearFieldError(field) {
    findErrorElement(field).textContent = '';
    getGroupControls(field).forEach((control) => control.removeAttribute('aria-invalid'));
}
export function checkField(field, rules, context) {
    const message = validateField(field, rules, context);
    if (message === '') {
        clearFieldError(field);
    }
    else {
        showFieldError(field, message);
    }
    return message;
}
const CHOICE_TYPES = new Set(['select-one', 'select-multiple', 'radio', 'checkbox', 'file']);
function isValidatable(field) {
    return field.willValidate === true && field.type !== 'submit';
}
function isChoiceField(field) {
    return CHOICE_TYPES.has(field.type);
}
function hasShownError(field) {
    return field.getAttribute('aria-invalid') === 'true';
}
function getFields(form) {
    const names = new Set();
    return Array.from(form.elements).filter((field) => {
        if (!isValidatable(field) || names.has(field.name)) {
            return false;
        }
        names.add(field.name);
        return true;
    });
}
export function validateForm(form, rules, context) {
    return getFields(form)
        .map((field) => ({ field, message: checkField(field, rules, context) }))
        .filter((error) => error.message !== '');
}
export function clearFormErrors(form) {
    getFields(form).forEach(clearFieldError);
}
function getFieldLabel(field) {
    const label = isGroupField(field) ? requireElement('legend', HTMLLegendElement, getErrorOwner(field)) : field.labels[0];
    return label.textContent.trim();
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
    requireElement('.error-summary__title', HTMLHeadingElement, summary).textContent = `У формі є помилки: ${errors.length}`;
    requireElement('.error-summary__list', HTMLUListElement, summary).replaceChildren(...errors.map(createSummaryItem));
    summary.hidden = errors.length === 0;
}
function recheckDependents(field, validation, context) {
    for (const name of validation.dependents[field.name] ?? []) {
        const dependent = field.form.elements[name];
        if (hasShownError(dependent)) {
            checkField(dependent, validation.rules, context);
        }
    }
}
export function handleInput(field, validation) {
    if (!isValidatable(field)) {
        return;
    }
    const context = validation.getContext();
    if (hasShownError(field)) {
        checkField(field, validation.rules, context);
    }
    recheckDependents(field, validation, context);
}
function isFormAction(element, form) {
    return element !== null && element.form === form && (element.type === 'submit' || element.type === 'reset');
}
export function handleFocusOut(field, validation, nextFocus) {
    if (!isValidatable(field) || isChoiceField(field) || isFormAction(nextFocus, field.form)) {
        return;
    }
    checkField(field, validation.rules, validation.getContext());
}
export function handleChange(field, validation) {
    if (!isValidatable(field) || !isChoiceField(field)) {
        return;
    }
    const context = validation.getContext();
    checkField(field, validation.rules, context);
    recheckDependents(field, validation, context);
}
//# sourceMappingURL=form-validation.js.map