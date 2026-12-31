import { describe, expect, it } from 'vitest';
import { buildSquareSrcset, buildSrcset, hasImageSet, isPhotoId } from '../src/images.js';

describe('адреси фото', () => {
  it('перелічують файли з ширинами', () => {
    expect(buildSrcset('g1', [320, 640])).toBe('images/g1-320.webp 320w, images/g1-640.webp 640w');
    expect(buildSquareSrcset('g1')).toContain('images/g1-square-480.webp 480w');
  });

  it('будуються лише для стандартного фото пристрою', () => {
    expect(hasImageSet({ id: 'g1', image: 'images/g1-640.webp' })).toBe(true);
    expect(hasImageSet({ id: 'g1', image: 'images/new.webp' })).toBe(false);
  });
});

describe('isPhotoId', () => {
  it.each([
    ['g12', true],
    ['../secret', false],
    [null, false],
  ])('перевіряє ідентифікатор %s', (id, expected) => {
    expect(isPhotoId(id)).toBe(expected);
  });
});
