import type { CatalogQuery } from './catalog-query.js';

export type FilterState = Pick<CatalogQuery, 'query' | 'category' | 'sort'>;

export const DEFAULT_STATE: FilterState = {
  query: '', category: 'all', sort: 'title-asc',
};
