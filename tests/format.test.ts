import { describe, expect, it } from 'vitest';
import {
  buildCatalogPageUrl,
  buildDetailsUrl,
  buildEditUrl,
  formatAveragePrice,
  formatCategory,
  formatCompareCount,
  formatCompareLimit,
  formatDate,
  formatFavoritesCount,
  formatNoResults,
  formatPageDescription,
  formatPageStatus,
  formatPageTitle,
  formatPrice,
  formatRating,
  formatStock,
  splitSpecs,
  toIsoDate,
} from '../src/format.js';
import { DEVICE_TYPES } from '../src/types/gadget.js';
import { createGadget, createQuery, normalizeSpaces } from './helpers.js';

describe('formatPrice', () => {
  it.each([
    [13000, '13 000 ₴'],
    [99.5, '99,50 ₴'],
  ])('форматує %d як ціну в гривнях', (value, expected) => {
    expect(normalizeSpaces(formatPrice(value))).toBe(expected);
  });

  it('округлює середню ціну до гривні', () => {
    expect(normalizeSpaces(formatAveragePrice(17416.67))).toBe('17 417 ₴');
  });
});

describe('дати', () => {
  it('показує дату словами', () => {
    expect(normalizeSpaces(formatDate('2026-07-22'))).toBe('22 липня 2026 р.');
  });

  it('перетворює дату на РРРР-ММ-ДД з нулями', () => {
    expect(toIsoDate(new Date(2026, 0, 5))).toBe('2026-01-05');
  });
});

describe('formatFavoritesCount', () => {
  it.each([
    [0, 'У вибраному 0 пристроїв'],
    [1, 'У вибраному 1 пристрій'],
    [2, 'У вибраному 2 пристрої'],
    [5, 'У вибраному 5 пристроїв'],
    [11, 'У вибраному 11 пристроїв'],
    [21, 'У вибраному 21 пристрій'],
    [1.5, 'У вибраному 1.5 пристрою'],
  ])('відмінює слово для числа %d', (count, expected) => {
    expect(formatFavoritesCount(count)).toBe(expected);
  });
});

describe('повідомлення про порівняння', () => {
  it.each([
    [0, ''],
    [2, 'До порівняння вибрано 2 з 3'],
    [3, 'До порівняння вибрано 3 з 3, це максимум'],
  ])('описує стан для %d вибраних', (count, expected) => {
    expect(formatCompareCount(count, 3)).toBe(expected);
  });

  it('пояснює, чому не можна додати ще один пристрій', () => {
    expect(formatCompareLimit(3)).toContain('Не більше 3 пристроїв');
  });
});

describe('formatPageStatus', () => {
  it('показує номер сторінки, лише якщо їх кілька', () => {
    expect(formatPageStatus({ total: 14, page: 2, pages: 3 })).toBe(
      'Знайдено 14 пристроїв, сторінка 2 з 3',
    );
    expect(formatPageStatus({ total: 1, page: 1, pages: 1 })).toBe('Знайдено 1 пристрій');
  });
});

describe('formatNoResults', () => {
  it('перелічує всі умови пошуку', () => {
    const query = createQuery({
      query: ' сон ',
      category: 'phone',
      priceMin: 100,
      priceMax: 200,
    });
    expect(normalizeSpaces(formatNoResults(query))).toBe(
      'За запитом «сон» у категорії «Телефон» з ціною від 100 ₴ до 200 ₴ нічого не знайдено.',
    );
  });

  it('починається з великої літери й без умов', () => {
    expect(formatNoResults(createQuery())).toBe('Нічого не знайдено.');
  });
});

describe('підписи', () => {
  it('має українську назву для кожного типу пристрою', () => {
    expect(DEVICE_TYPES.map(formatCategory)).toEqual([
      'Телефон',
      'Ноутбук',
      'Навушники',
      'Планшет',
    ]);
  });

  it('описує наявність, оцінку й заголовок сторінки', () => {
    expect(formatStock(true)).toBe('Є в наявності');
    expect(formatStock(false)).toBe('Немає в наявності');
    expect(formatRating(4)).toBe('Оцінка 4 з 5');
    expect(formatPageTitle('Каталог')).toBe('Каталог – GadgetHub');
  });

  it('пропускає порожні рядки характеристик', () => {
    expect(splitSpecs('Bluetooth 5.2\n\nВага 250 г\n')).toEqual(['Bluetooth 5.2', 'Вага 250 г']);
  });

  it('бере характеристики в опис сторінки, якщо опису немає', () => {
    const text = formatPageDescription(createGadget({ description: null }));
    expect(normalizeSpaces(text)).toBe('Sony WH-1000XM5, 13 000 ₴. Bluetooth 5.2, Вага 250 г');
  });
});

describe('адреси сторінок', () => {
  const baseUrl = 'https://example.com/lab19/about.html';

  it('будує адреси відносно поточної сторінки й кодує ідентифікатор', () => {
    expect(buildCatalogPageUrl(baseUrl)).toBe('https://example.com/lab19/index.html');
    expect(buildDetailsUrl('a b', baseUrl)).toBe('https://example.com/lab19/details.html?id=a+b');
    expect(buildEditUrl('g1', baseUrl)).toBe('https://example.com/lab19/admin-edit.html?id=g1');
  });
});
