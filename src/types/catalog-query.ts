import type { DeviceType } from './gadget.js';

export const SORT_KEYS = [
  'title-asc',
  'price-asc',
  'price-desc',
  'year-desc',
  'date-desc',
] as const;

export type SortKey = (typeof SORT_KEYS)[number];

export interface CatalogQuery {
  query: string;
  category: DeviceType | 'all';
  priceMin: number | null;
  priceMax: number | null;
  sort: SortKey;
  page: number;
}

export interface Page<T> {
  data: readonly T[];
  page: number;
  pages: number;
  total: number;
}

export const PER_PAGE = 6;

export const DEFAULT_QUERY: CatalogQuery = {
  query: '',
  category: 'all',
  priceMin: null,
  priceMax: null,
  sort: 'title-asc',
  page: 1,
};
