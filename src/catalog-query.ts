import { normalize } from './collection.js';
import { parseOptionalNumber } from './form-values.js';
import { isCategoryFilter, isSortKey } from './guards.js';
import { DEFAULT_QUERY } from './types/catalog-query.js';
import type { CatalogQuery, SortKey } from './types/catalog-query.js';

const QUERY_PARAMS = ['q', 'category', 'priceMin', 'priceMax', 'sort', 'page'] as const;

const SORT_PARAMS = {
  'title-asc': 'title',
  'price-asc': 'price',
  'price-desc': '-price',
  'year-desc': '-releaseYear',
  'date-desc': '-addedAt',
} satisfies Record<SortKey, string>;

function parsePage(text: string | null): number {
  const page = parseOptionalNumber(text ?? '');
  return page !== null && Number.isSafeInteger(page) && page >= 1 ? page : DEFAULT_QUERY.page;
}

function parsePrice(text: string | null): number | null {
  const price = parseOptionalNumber(text ?? '');
  return price !== null && price >= 0 ? price : null;
}

export function readCatalogQuery(params: URLSearchParams): CatalogQuery {
  const category = params.get('category') ?? '';
  const sort = params.get('sort') ?? '';
  return {
    query: params.get('q') ?? DEFAULT_QUERY.query,
    category: isCategoryFilter(category) ? category : DEFAULT_QUERY.category,
    priceMin: parsePrice(params.get('priceMin')),
    priceMax: parsePrice(params.get('priceMax')),
    sort: isSortKey(sort) ? sort : DEFAULT_QUERY.sort,
    page: parsePage(params.get('page')),
  };
}

export function writeCatalogQuery(query: CatalogQuery): string {
  const params = new URLSearchParams();
  const text = query.query.trim();
  if (text !== '') {
    params.set('q', text);
  }
  if (query.category !== DEFAULT_QUERY.category) {
    params.set('category', query.category);
  }
  if (query.priceMin !== null) {
    params.set('priceMin', String(query.priceMin));
  }
  if (query.priceMax !== null) {
    params.set('priceMax', String(query.priceMax));
  }
  if (query.sort !== DEFAULT_QUERY.sort) {
    params.set('sort', query.sort);
  }
  if (query.page !== DEFAULT_QUERY.page) {
    params.set('page', String(query.page));
  }
  return params.toString();
}

export function buildCatalogUrl(query: CatalogQuery, currentUrl: string): URL {
  const url = new URL(currentUrl);
  for (const name of QUERY_PARAMS) {
    url.searchParams.delete(name);
  }
  for (const [name, value] of new URLSearchParams(writeCatalogQuery(query))) {
    url.searchParams.append(name, value);
  }
  return url;
}

export function hasSameFilters(a: CatalogQuery, b: CatalogQuery): boolean {
  return writeCatalogQuery({ ...a, page: 1 }) === writeCatalogQuery({ ...b, page: 1 });
}

function buildPriceCondition(
  { priceMin, priceMax }: Pick<CatalogQuery, 'priceMin' | 'priceMax'>,
): Record<string, number> | null {
  const condition: Record<string, number> = {};
  if (priceMin !== null) {
    condition.gte = priceMin;
  }
  if (priceMax !== null) {
    condition.lte = priceMax;
  }
  return Object.keys(condition).length === 0 ? null : condition;
}

export function buildWhere(query: CatalogQuery): Record<string, unknown> | null {
  const where: Record<string, unknown> = {};
  if (query.category !== 'all') {
    where.category = { eq: query.category };
  }
  const price = buildPriceCondition(query);
  if (price !== null) {
    where.price = price;
  }
  const needle = normalize(query.query);
  if (needle !== '') {
    where.or = [
      { title: { contains: needle } },
      { specs: { contains: needle } },
    ];
  }
  return Object.keys(where).length === 0 ? null : where;
}

export function buildCatalogParams(
  query: CatalogQuery,
  perPage: number,
): Record<string, string> {
  const params: Record<string, string> = {
    _sort: SORT_PARAMS[query.sort],
    _page: String(query.page),
    _per_page: String(perPage),
  };
  const where = buildWhere(query);
  if (where !== null) {
    params._where = JSON.stringify(where);
  }
  return params;
}
