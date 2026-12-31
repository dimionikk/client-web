import { describe, expect, it } from 'vitest';
import { requireElement } from '../src/dom.js';
import { getNativeMessage } from '../src/messages.js';
import { normalizeSpaces } from './helpers.js';

function readMessage(markup: string): string {
  document.body.innerHTML = markup;
  return normalizeSpaces(getNativeMessage(requireElement('input', HTMLInputElement)));
}

describe('getNativeMessage', () => {
  it.each([
    ['порожнє обов’язкове поле', '<input required>', 'Заповніть це поле'],
    ['непозначений прапорець', '<input type="checkbox" required>', 'Позначте це поле'],
    [
      'некоректна пошта',
      '<input type="email" value="abc">',
      'Введіть адресу у форматі name@example.com',
    ],
    [
      'число поза межами',
      '<input type="number" min="1" max="200000" value="0">',
      'Вкажіть значення від 1 до 200 000',
    ],
    [
      'дата поза межами',
      '<input type="date" min="2024-01-01" value="2023-12-31">',
      'Вкажіть дату не менше 1 січня 2024 р.',
    ],
    ['дробове число', '<input type="number" min="1" step="1" value="1.5">', 'Введіть ціле число'],
    [
      'власне пояснення формату',
      '<input pattern="[A-Z]+" data-pattern-message="Лише великі літери" value="abc">',
      'Лише великі літери',
    ],
    ['коректне значення', '<input required value="abc">', ''],
  ])('%s', (_label, markup, expected) => {
    expect(readMessage(markup)).toBe(expected);
  });
});
