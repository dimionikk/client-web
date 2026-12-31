import { formatCharCount, formatDate, formatNumber } from './format.js';
import type { FormField } from './form-fields.js';

const PROBLEMS = [
  'valueMissing',
  'badInput',
  'typeMismatch',
  'patternMismatch',
  'tooShort',
  'tooLong',
  'rangeUnderflow',
  'rangeOverflow',
  'stepMismatch',
] as const;

type Problem = (typeof PROBLEMS)[number];

const DEFAULT_MESSAGE = 'Введіть коректне значення';

const MISSING_MESSAGES: Readonly<Record<string, string>> = {
  'select-one': 'Оберіть варіант зі списку',
  radio: 'Оберіть один із варіантів',
  checkbox: 'Позначте це поле',
  file: 'Оберіть файл',
};

const BAD_INPUT_MESSAGES: Readonly<Record<string, string>> = {
  number: 'Введіть число',
  date: 'Введіть повну дату',
  time: 'Введіть повний час',
};

const RANGE_NOUNS: Readonly<Record<string, string>> = {
  date: 'дату',
  time: 'час',
};

function formatBound(type: string, value: string): string {
  if (value === '') {
    return '';
  }
  switch (type) {
    case 'date':
      return formatDate(value);
    case 'number':
      return formatNumber(Number(value));
    default:
      return value;
  }
}

function describeRange(field: FormField): string {
  if (!(field instanceof HTMLInputElement)) {
    return DEFAULT_MESSAGE;
  }
  const noun = RANGE_NOUNS[field.type] ?? 'значення';
  const min = formatBound(field.type, field.min);
  const max = formatBound(field.type, field.max);
  if (min !== '' && max !== '') {
    return `Вкажіть ${noun} від ${min} до ${max}`;
  }
  return min !== '' ? `Вкажіть ${noun} не менше ${min}` : `Вкажіть ${noun} не більше ${max}`;
}

function describeStep(field: FormField): string {
  if (!(field instanceof HTMLInputElement)) {
    return DEFAULT_MESSAGE;
  }
  const [, fraction = ''] = field.step.split('.');
  return fraction === ''
    ? 'Введіть ціле число'
    : `Введіть число, що має не більше ${String(fraction.length)} знаків після коми`;
}

function describeTooShort(field: FormField): string {
  return field instanceof HTMLSelectElement
    ? DEFAULT_MESSAGE
    : `Введіть щонайменше ${formatCharCount(field.minLength)}`;
}

function describeTooLong(field: FormField): string {
  return field instanceof HTMLSelectElement
    ? DEFAULT_MESSAGE
    : `Введіть не більше ${formatCharCount(field.maxLength)}`;
}

const MESSAGES: Record<Problem, (field: FormField) => string> = {
  valueMissing: (field) =>
    field.dataset.missingMessage ?? MISSING_MESSAGES[field.type] ?? 'Заповніть це поле',
  badInput: (field) => BAD_INPUT_MESSAGES[field.type] ?? DEFAULT_MESSAGE,
  typeMismatch: (field) =>
    field.type === 'email'
      ? 'Введіть адресу у форматі name@example.com'
      : 'Введіть значення у правильному форматі',
  patternMismatch: (field) =>
    field.dataset.patternMessage ?? 'Введіть значення у потрібному форматі',
  tooShort: describeTooShort,
  tooLong: describeTooLong,
  rangeUnderflow: describeRange,
  rangeOverflow: describeRange,
  stepMismatch: describeStep,
};

export function getNativeMessage(field: FormField): string {
  const problem = PROBLEMS.find((name) => field.validity[name]);
  return problem === undefined ? '' : MESSAGES[problem](field);
}
