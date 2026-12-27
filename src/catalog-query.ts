import { normalize } from './collection.js';
import type { CatalogQuery, SortKey } from './types/catalog-query.js';

const SORT_PARAMS = {
  'title-asc': 'title',
  'price-asc': 'price',
  'price-desc': '-price',
  'year-desc': '-releaseYear',
  'date-desc': '-addedAt',
} satisfies Record<SortKey, string>;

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
