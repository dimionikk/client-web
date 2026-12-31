import { beforeEach, describe, expect, it } from 'vitest';
import { requireElement } from '../src/dom.js';
import { fillFilterForm, readQueryFromForm } from '../src/filter-form.js';
import { DEFAULT_QUERY } from '../src/types/catalog-query.js';
import { createQuery } from './helpers.js';
import { showCatalogPage } from './page.js';

let form: HTMLFormElement;

beforeEach(() => {
  showCatalogPage();
  form = requireElement('#filter-form', HTMLFormElement);
});

describe('форма фільтрів', () => {
  it('незаповнена дає запит за замовчуванням', () => {
    expect(readQueryFromForm(form)).toEqual(DEFAULT_QUERY);
  });

  it('повертає ті самі фільтри, якими її заповнили, з першої сторінки', () => {
    const query = createQuery({
      query: 'mini',
      category: 'phone',
      priceMin: 100,
      priceMax: 5000,
      sort: 'year-desc',
      page: 3,
    });
    fillFilterForm(form, query);
    expect(readQueryFromForm(form)).toEqual({ ...query, page: 1 });
  });

  it('відкидає підроблену категорію', () => {
    const option = requireElement('[name="category"]', HTMLInputElement, form);
    option.value = 'fridge';
    option.checked = true;
    expect(readQueryFromForm(form).category).toBe('all');
  });
});
