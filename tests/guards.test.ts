import { describe, expect, it } from 'vitest';
import { isCategoryFilter, isDeviceType, isRating, isSortKey, isTheme } from '../src/guards.js';

describe('функції-перевірки', () => {
  it('приймають відомі значення', () => {
    expect(isDeviceType('phone')).toBe(true);
    expect(isCategoryFilter('all')).toBe(true);
    expect(isSortKey('price-asc')).toBe(true);
    expect(isRating(5)).toBe(true);
    expect(isTheme('dark')).toBe(true);
  });

  it.each([
    ['тип пристрою', isDeviceType, 'all'],
    ['фільтр за типом', isCategoryFilter, 'fridge'],
    ['сортування', isSortKey, 'price'],
    ['оцінку', isRating, '5'],
    ['тему', isTheme, 'purple'],
  ])('відхиляють невідоме значення: %s', (_label, isValid, value) => {
    expect(isValid(value)).toBe(false);
  });
});
