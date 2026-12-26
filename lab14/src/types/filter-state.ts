import type { DeviceType } from './gadget.js';

export const SORT_KEYS = [
  'title-asc', 'price-asc', 'price-desc', 'year-desc', 'date-desc',
] as const;

export type SortKey = (typeof SORT_KEYS)[number];

export interface FilterState {
  query: string;
  category: DeviceType | 'all';
  sort: SortKey;
}

export const DEFAULT_STATE: FilterState = {
  query: '', category: 'all', sort: 'title-asc',
};
