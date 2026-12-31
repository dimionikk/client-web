import { describe, expect, it } from 'vitest';
import { normalizePhone, parseOptionalNumber, readText } from '../src/form-values.js';

describe('readText', () => {
  it('повертає текст поля, а для файлу чи відсутнього поля порожній рядок', () => {
    const data = new FormData();
    data.set('query', 'sony');
    data.set('image', new File(['photo'], 'photo.jpg'));
    expect(readText(data, 'query')).toBe('sony');
    expect(readText(data, 'image')).toBe('');
    expect(readText(data, 'sort')).toBe('');
  });
});

describe('parseOptionalNumber', () => {
  it.each([
    [' 12.5 ', 12.5],
    ['0', 0],
    ['', null],
    ['   ', null],
    ['abc', null],
  ])('читає «%s» як %s', (text, expected) => {
    expect(parseOptionalNumber(text)).toBe(expected);
  });
});

describe('normalizePhone', () => {
  it('прибирає пробіли й дефіси', () => {
    expect(normalizePhone('+380 50 111-22-33')).toBe('+380501112233');
  });
});
