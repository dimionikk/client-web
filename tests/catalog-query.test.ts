import { describe, expect, it } from 'vitest';
import {
  buildCatalogParams,
  buildCatalogUrl,
  buildWhere,
  hasSameFilters,
  readCatalogQuery,
  writeCatalogQuery,
} from '../src/catalog-query.js';
import { DEFAULT_QUERY } from '../src/types/catalog-query.js';
import { createQuery } from './helpers.js';

const fullQuery = createQuery({
  query: 'sony',
  category: 'headphones',
  priceMin: 1000,
  priceMax: 20000,
  sort: 'price-desc',
  page: 2,
});

describe('readCatalogQuery', () => {
  it('читає всі параметри адреси', () => {
    const params = new URLSearchParams(
      'q=sony&category=headphones&priceMin=1000&priceMax=20000&sort=price-desc&page=2',
    );
    expect(readCatalogQuery(params)).toEqual(fullQuery);
  });

  it.each([
    ['порожньої адреси', ''],
    ['невідомої категорії', 'category=fridge'],
    ['невідомого сортування', 'sort=random'],
    ["від'ємної ціни", 'priceMin=-5'],
    ['нечислової ціни', 'priceMax=abc'],
    ['нульової сторінки', 'page=0'],
    ['дробової сторінки', 'page=1.5'],
  ])('повертає значення за замовчуванням для %s', (_label, search) => {
    expect(readCatalogQuery(new URLSearchParams(search))).toEqual(DEFAULT_QUERY);
  });
});

describe('writeCatalogQuery', () => {
  it('не записує значення за замовчуванням', () => {
    expect(writeCatalogQuery(DEFAULT_QUERY)).toBe('');
  });

  it('записує запит, який читається назад без змін', () => {
    expect(readCatalogQuery(new URLSearchParams(writeCatalogQuery(fullQuery)))).toEqual(fullQuery);
  });
});

describe('buildCatalogUrl', () => {
  it('замінює фільтри й зберігає сторонні параметри', () => {
    const url = buildCatalogUrl(
      createQuery({ category: 'phone' }),
      'https://example.com/index.html?source=mock&q=old&page=3',
    );
    expect(url.search).toBe('?source=mock&category=phone');
  });
});

describe('hasSameFilters', () => {
  it('не зважає на номер сторінки', () => {
    expect(hasSameFilters(fullQuery, { ...fullQuery, page: 5 })).toBe(true);
  });

  it('помічає зміну фільтра', () => {
    expect(hasSameFilters(fullQuery, { ...fullQuery, category: 'phone' })).toBe(false);
  });
});

describe('параметри запиту до сервера', () => {
  it('не мають умови, якщо фільтрів немає', () => {
    expect(buildWhere(DEFAULT_QUERY)).toBeNull();
    expect(buildCatalogParams(DEFAULT_QUERY, 6)).toEqual({
      _sort: 'title',
      _page: '1',
      _per_page: '6',
    });
  });

  it('поєднують тип, межі ціни й пошук', () => {
    expect(buildWhere(fullQuery)).toEqual({
      category: { eq: 'headphones' },
      price: { gte: 1000, lte: 20000 },
      or: [{ title: { contains: 'sony' } }, { specs: { contains: 'sony' } }],
    });
  });
});
