import { describe, expect, it } from 'vitest';
import { paginate } from '../src/paginate.js';

const numbers = [1, 2, 3, 4, 5, 6, 7];

describe('paginate', () => {
  it('повертає елементи потрібної сторінки', () => {
    expect(paginate(numbers, 2, 3)).toEqual({ data: [4, 5, 6], page: 2, pages: 3, total: 7 });
  });

  it('залишає на останній сторінці решту елементів', () => {
    expect(paginate(numbers, 3, 3).data).toEqual([7]);
  });

  it.each([
    ['меншого за перший', 0, 1],
    ['більшого за останній', 99, 3],
  ])('виправляє номер сторінки, %s', (_label, page, expected) => {
    expect(paginate(numbers, page, 3).page).toBe(expected);
  });

  it('має одну порожню сторінку для порожнього списку', () => {
    expect(paginate([], 1, 3)).toEqual({ data: [], page: 1, pages: 1, total: 0 });
  });
});
