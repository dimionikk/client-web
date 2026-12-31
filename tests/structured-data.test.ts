import { describe, expect, it } from 'vitest';
import { SITE_URL } from '../src/config.js';
import { createProductData } from '../src/structured-data.js';
import { createGadget } from './helpers.js';

describe('createProductData', () => {
  it('записує повну адресу фото', () => {
    expect(createProductData(createGadget()).image).toBe(`${SITE_URL}images/g1-640.webp`);
  });

  it.each([null, 'http://', 'javascript:alert(1)'])('не додає фото з адресою %s', (image) => {
    expect(createProductData(createGadget({ image })).image).toBeUndefined();
  });
});
