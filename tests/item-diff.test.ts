import { describe, expect, it } from 'vitest';
import { diffItem, isEmptyPatch } from '../src/item-diff.js';
import { createGadget } from './helpers.js';

describe('diffItem', () => {
  it('повертає лише змінені поля', () => {
    const original = createGadget();
    expect(diffItem(original, { ...original, price: 12000, inStock: false })).toEqual({
      price: 12000,
      inStock: false,
    });
  });

  it('порівнює модифікації за вмістом, а не за посиланням', () => {
    const variants = [{ name: 'Black', keySpec: '256 ГБ', price: 13000 }];
    const original = createGadget({ variants });
    const patch = diffItem(original, { ...original, variants: structuredClone(variants) });
    expect(isEmptyPatch(patch)).toBe(true);
  });
});

describe('isEmptyPatch', () => {
  it('відрізняє зміну на null від відсутності змін', () => {
    expect(isEmptyPatch({ image: null })).toBe(false);
    expect(isEmptyPatch({})).toBe(true);
  });
});
