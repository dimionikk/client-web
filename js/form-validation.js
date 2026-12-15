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

function findErrorElement(field) {
  return requireElement(`#${field.id}-error`, field.form);
}

export function showFieldError(field, message) {
  findErrorElement(field).textContent = message;
  field.setAttribute('aria-invalid', 'true');
}

export function clearFieldError(field) {
  findErrorElement(field).textContent = '';
  field.removeAttribute('aria-invalid');
}

export function checkField(field, rules, context) {
  const message = validateField(field, rules, context);
  if (message === '') {
    clearFieldError(field);
  } else {
    showFieldError(field, message);
  }
  return message;
}

function getFields(form) {
  const names = new Set();
  return Array.from(form.elements).filter((field) => {
    if (!field.willValidate || field.type === 'submit' || names.has(field.name)) {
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