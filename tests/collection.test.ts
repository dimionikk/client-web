import { describe, expect, it } from 'vitest';
import {
  applyFilters,
  calculateStats,
  countByCategory,
  filterByCategory,
  filterByPrice,
  filterByQuery,
  findSimilar,
  getSimilarPriceRange,
  getSuggestions,
  lookupItem,
} from '../src/collection.js';
import type { SortKey } from '../src/types/catalog-query.js';
import { createGadget, getIds } from './helpers.js';

const items = [
  createGadget({ id: 'g1', title: 'Sony WH-1000XM5', price: 13000 }),
  createGadget({
    id: 'g2',
    title: 'Samsung Galaxy S24',
    category: 'phone',
    price: 30000,
    releaseYear: 2024,
    addedAt: '2026-02-14',
    specs: 'Камера 50 Мп',
    inStock: false,
  }),
  createGadget({
    id: 'g3',
    title: 'Єнот H2',
    price: 5000,
    releaseYear: 2025,
    addedAt: '2024-01-01',
    specs: 'Bluetooth 5.4',
  }),
];

describe('filterByQuery', () => {
  it.each([
    ['без урахування регістру й зайвих пробілів', '  SAMSUNG   galaxy ', ['g2']],
    ['за характеристикою', 'bluetooth', ['g1', 'g3']],
    ['за українською назвою', 'єнот', ['g3']],
    ['усі пристрої для порожнього запиту', '   ', ['g1', 'g2', 'g3']],
    ['нічого для невідомого тексту', 'холодильник', []],
  ])('знаходить %s', (_label, query, expected) => {
    expect(getIds(filterByQuery(items, query))).toEqual(expected);
  });
});

describe('filterByCategory', () => {
  it('залишає лише пристрої обраного типу', () => {
    expect(getIds(filterByCategory(items, 'headphones'))).toEqual(['g1', 'g3']);
  });

  it('повертає всі пристрої для значення all', () => {
    expect(filterByCategory(items, 'all')).toHaveLength(3);
  });
});

describe('filterByPrice', () => {
  it('включає межі діапазону', () => {
    expect(getIds(filterByPrice(items, { min: 5000, max: 13000 }))).toEqual(['g1', 'g3']);
  });
});

describe('applyFilters', () => {
  it.each<[SortKey, string[]]>([
    ['title-asc', ['g3', 'g2', 'g1']],
    ['price-asc', ['g3', 'g1', 'g2']],
    ['price-desc', ['g2', 'g1', 'g3']],
    ['year-desc', ['g3', 'g2', 'g1']],
    ['date-desc', ['g2', 'g1', 'g3']],
  ])('сортує за ключем %s', (sort, expected) => {
    expect(getIds(applyFilters(items, { category: 'all', sort }))).toEqual(expected);
  });

  it('не змінює вхідний масив', () => {
    applyFilters(items, { category: 'all', sort: 'price-asc' });
    expect(getIds(items)).toEqual(['g1', 'g2', 'g3']);
  });
});

describe('calculateStats', () => {
  it('рахує кількість, середню ціну, межі й наявність', () => {
    expect(calculateStats(items)).toEqual({
      count: 3,
      average: 16000,
      min: 5000,
      max: 30000,
      inStock: 2,
    });
  });

  it('повертає null замість цін для порожнього списку', () => {
    expect(calculateStats([])).toEqual({
      count: 0,
      average: null,
      min: null,
      max: null,
      inStock: 0,
    });
  });
});

describe('countByCategory', () => {
  it('рахує пристрої за типами й показує нуль для відсутніх', () => {
    expect(countByCategory(items)).toEqual({ phone: 1, laptop: 0, headphones: 2, tablet: 0 });
  });
});

describe('lookupItem', () => {
  it('повертає знайдений пристрій', () => {
    expect(lookupItem(items, 'g2')).toEqual({ status: 'found', item: items[1] });
  });

  it.each([['g99'], [null]])('повертає not-found для %s', (id) => {
    expect(lookupItem(items, id)).toEqual({ status: 'not-found', id });
  });
});

describe('схожі пристрої', () => {
  it('рахує діапазон ціни ±20 %', () => {
    expect(getSimilarPriceRange(10000)).toEqual({ min: 8000, max: 12000 });
  });

  it('ставить найближчі за ціною першими й не включає сам пристрій', () => {
    const target = createGadget({ id: 'g1', price: 13000 });
    expect(getIds(findSimilar(items, target, 2))).toEqual(['g3', 'g2']);
  });
});

describe('getSuggestions', () => {
  it('повертає лише поля підказки й не більше ліміту', () => {
    expect(getSuggestions(items, 'bluetooth', 1)).toEqual([
      { id: 'g1', title: 'Sony WH-1000XM5', price: 13000 },
    ]);
  });

  it('не пропонує нічого для порожнього запиту', () => {
    expect(getSuggestions(items, ' ', 5)).toEqual([]);
  });
});
