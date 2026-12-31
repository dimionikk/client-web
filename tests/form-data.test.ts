import { describe, expect, it } from 'vitest';
import { cleanText, formDataToItem, toLines, toOptionalText } from '../src/form-data.js';
import { createGadget } from './helpers.js';

function createFormData(fields: Record<string, string> = {}): FormData {
  const data = new FormData();
  const values = {
    title: '  Sony   WH-1000XM5 ',
    model: 'WH-1000XM5',
    category: 'headphones',
    price: '13000',
    releaseYear: '2022',
    addedAt: '2025-03-10',
    imageAlt: '',
    specs: 'Bluetooth 5.2\r\n\r\n Вага  250 г ',
    description: '',
    ...fields,
  };
  for (const [name, value] of Object.entries(values)) {
    data.set(name, value);
  }
  return data;
}

describe('очищення тексту', () => {
  it('прибирає зайві пробіли', () => {
    expect(cleanText('  a   b ')).toBe('a b');
  });

  it('перетворює порожній текст на null', () => {
    expect(toOptionalText('   ')).toBeNull();
    expect(toOptionalText(' опис ')).toBe('опис');
  });

  it('ділить текст на непорожні рядки', () => {
    expect(toLines('a\r\n\n b ')).toEqual(['a', 'b']);
  });
});

describe('formDataToItem', () => {
  it('збирає пристрій з полів форми', () => {
    expect(formDataToItem(createFormData())).toEqual({
      ok: true,
      item: {
        title: 'Sony WH-1000XM5',
        model: 'WH-1000XM5',
        category: 'headphones',
        price: 13000,
        releaseYear: 2022,
        addedAt: '2025-03-10',
        image: null,
        imageAlt: null,
        specs: 'Bluetooth 5.2\nВага 250 г',
        description: null,
        manufacturerUrl: null,
        inStock: false,
        variants: [],
      },
    });
  });

  it.each([
    ['category', 'fridge'],
    ['price', ''],
    ['releaseYear', 'abc'],
  ])('повідомляє про некоректне поле %s', (field, value) => {
    expect(formDataToItem(createFormData({ [field]: value }))).toEqual({ ok: false, field });
  });

  it('зберігає фото, сайт виробника й модифікації, яких немає у формі', () => {
    const variants = [{ name: 'Black', keySpec: '256 ГБ', price: 13000 }];
    const result = formDataToItem(createFormData(), createGadget({ variants }));
    expect(result).toMatchObject({
      ok: true,
      item: {
        image: 'images/g1-640.webp',
        manufacturerUrl: 'https://www.sony.ua/',
        variants,
      },
    });
  });

  it('бере шлях із вибраного файлу', () => {
    const data = createFormData();
    data.set('image', new File(['photo'], 'new.webp', { type: 'image/webp' }));
    expect(formDataToItem(data)).toMatchObject({ ok: true, item: { image: 'images/new.webp' } });
  });
});
