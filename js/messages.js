import { formatCharCount, formatDate, formatNumber } from './format.js';
const MISSING_MESSAGES = {
    'select-one': 'Оберіть варіант зі списку',
    radio: 'Оберіть один із варіантів',
    checkbox: 'Позначте це поле',
    file: 'Оберіть файл',
};
const BAD_INPUT_MESSAGES = {
    number: 'Введіть число',
    date: 'Введіть повну дату',
    time: 'Введіть повний час',
};
const RANGE_NOUNS = {
    date: 'дату',
    time: 'час',
};
function formatBound(field, value) {
    if (field.type === 'date') {
        return formatDate(value);
    }
    if (field.type === 'number') {
        return formatNumber(Number(value));
    }
    return value;
}
function describeRange(field) {
    const noun = RANGE_NOUNS[field.type] ?? 'значення';
    const min = field.min === '' ? '' : formatBound(field, field.min);
    const max = field.max === '' ? '' : formatBound(field, field.max);
    if (min !== '' && max !== '') {
        return `Вкажіть ${noun} від ${min} до ${max}`;
    }
    return min !== '' ? `Вкажіть ${noun} не менше ${min}` : `Вкажіть ${noun} не більше ${max}`;
}
function describeStep(field) {
    const [, fraction = ''] = field.step.split('.');
    return fraction === ''
        ? 'Введіть ціле число'
        : `Введіть число, що має не більше ${fraction.length} знаків після коми`;
}
const MESSAGES = {
    valueMissing: (field) => field.dataset.missingMessage ?? MISSING_MESSAGES[field.type] ?? 'Заповніть це поле',
    badInput: (field) => BAD_INPUT_MESSAGES[field.type] ?? 'Введіть коректне значення',
    typeMismatch: (field) => field.type === 'email'
        ? 'Введіть адресу у форматі name@example.com'
        : 'Введіть значення у правильному форматі',
    patternMismatch: (field) => field.dataset.patternMessage ?? 'Введіть значення у потрібному форматі',
    tooShort: (field) => `Введіть щонайменше ${formatCharCount(field.minLength)}`,
    tooLong: (field) => `Введіть не більше ${formatCharCount(field.maxLength)}`,
    rangeUnderflow: describeRange,
    rangeOverflow: describeRange,
    stepMismatch: describeStep,
};
export function getNativeMessage(field) {
    const failed = Object.keys(MESSAGES).find((key) => field.validity[key]);
    return failed === undefined ? '' : MESSAGES[failed](field);
}
//# sourceMappingURL=messages.js.map