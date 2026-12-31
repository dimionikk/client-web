import { describe, expect, it } from 'vitest';
import type { ValidationContext } from '../src/types/validation.js';
import {
  ITEM_DEPENDENTS,
  createFeedbackRules,
  createItemRules,
  minLengthAfterTrim,
  validateImageAlt,
  validateNotInFuture,
  validateTitleUnique,
  validateYearNotInFuture,
} from '../src/validators.js';
import { createGadget } from './helpers.js';

function createContext(fields: Partial<ValidationContext> = {}): ValidationContext {
  return {
    items: [createGadget({ id: 'g1', title: 'Sony WH-1000XM5' })],
    currentId: null,
    today: '2026-12-31',
    image: '',
    currentImage: null,
    ...fields,
  };
}

describe('minLengthAfterTrim', () => {
  it.each([
    ['приймає порожнє значення', '', ''],
    ['приймає достатню довжину', 'abc', ''],
    [
      'не рахує пробіли на краях',
      '  ab  ',
      'Введіть щонайменше 3 символи без урахування пробілів на краях',
    ],
  ])('%s', (_label, value, expected) => {
    expect(minLengthAfterTrim(3)(value, createContext())).toBe(expected);
  });
});

describe('validateTitleUnique', () => {
  it('знаходить дубль в іншому регістрі', () => {
    expect(validateTitleUnique('  sony  wh-1000xm5 ', createContext())).not.toBe('');
  });

  it('дозволяє назву пристрою, який зараз редагують', () => {
    expect(validateTitleUnique('Sony WH-1000XM5', createContext({ currentId: 'g1' }))).toBe('');
  });

  it('приймає нову назву', () => {
    expect(validateTitleUnique('Sony WH-1000XM6', createContext())).toBe('');
  });
});

describe('перевірки дати', () => {
  it.each([
    ['2026', ''],
    ['', ''],
    ['2027', 'Вкажіть рік не пізніше поточного (2026)'],
  ])('рік випуску «%s»', (value, expected) => {
    expect(validateYearNotInFuture(value, createContext())).toBe(expected);
  });

  it.each([
    ['2026-12-31', ''],
    ['', ''],
    ['2027-01-01', 'Дата додавання не може бути пізніше сьогоднішньої'],
  ])('дата додавання «%s»', (value, expected) => {
    expect(validateNotInFuture(value, createContext())).toBe(expected);
  });
});

describe('validateImageAlt', () => {
  it('вимагає опис, якщо фото вибрано або вже збережено', () => {
    expect(validateImageAlt('', createContext({ image: 'photo.webp' }))).not.toBe('');
    expect(validateImageAlt(' ', createContext({ currentImage: 'images/g1.webp' }))).not.toBe('');
  });

  it('не вимагає опису без фото', () => {
    expect(validateImageAlt('', createContext())).toBe('');
  });
});

describe('набори правил', () => {
  it('містять правила для полів пристрою й відгуку', () => {
    expect([...createItemRules({ titleMinLength: 3 }).keys()]).toEqual([
      'title',
      'releaseYear',
      'addedAt',
      'imageAlt',
    ]);
    expect(createFeedbackRules({ commentMinLength: 10 }).get('comment')).toHaveLength(1);
  });

  it('перевіряють опис фото разом із самим фото', () => {
    expect(ITEM_DEPENDENTS.get('image')).toEqual(['imageAlt']);
  });
});
