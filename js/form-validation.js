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
