import { readCatalogQuery } from './catalog-query.js';
import { requireElement } from './dom.js';
import { DEFAULT_QUERY } from './types/catalog-query.js';
import type { CatalogQuery } from './types/catalog-query.js';

export function readQueryFromForm(form: HTMLFormElement): CatalogQuery {
  const params = new URLSearchParams();
  for (const [name, value] of new FormData(form)) {
    if (typeof value === 'string') {
      params.append(name, value);
    }
  }
  return { ...readCatalogQuery(params), page: DEFAULT_QUERY.page };
}

function toFieldText(value: number | null): string {
  return value === null ? '' : String(value);
}

export function fillFilterForm(form: HTMLFormElement, query: CatalogQuery): void {
  requireElement('[name="q"]', HTMLInputElement, form).value = query.query;
  requireElement('[name="priceMin"]', HTMLInputElement, form).value = toFieldText(query.priceMin);
  requireElement('[name="priceMax"]', HTMLInputElement, form).value = toFieldText(query.priceMax);
  requireElement('[name="sort"]', HTMLSelectElement, form).value = query.sort;
  requireElement(`[name="category"][value="${query.category}"]`, HTMLInputElement, form).checked =
    true;
}
