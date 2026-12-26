import { splitSpecs } from './format.js';
import type { FilterState, SortKey } from './types/filter-state.js';
import type { DeviceType, Gadget, GadgetSuggestion } from './types/gadget.js';

export type Comparator<T> = (a: T, b: T) => number;

export interface CatalogStats {
  count: number;
  average: number | null;
  min: number | null;
  max: number | null;
  inStock: number;
}

export interface PriceRange {
  min: number;
  max: number;
}

export type LookupResult =
  | { status: 'found'; item: Gadget }
  | { status: 'not-found'; id: string | null };

const SIMILAR_PRICE_RANGE = 0.2;

const collator = new Intl.Collator('uk-UA');

export function normalize(text: string): string {
  return text.trim().replace(/\s+/g, ' ').toLocaleLowerCase('uk-UA');
}

export function matchesQuery(item: Gadget, query: string): boolean {
  const needle = normalize(query);
  if (needle === '') {
    return true;
  }
  return [item.title, ...splitSpecs(item.specs)].some((text) => normalize(text).includes(needle));
}

export function filterByQuery(items: readonly Gadget[], query: string): Gadget[] {
  return items.filter((item) => matchesQuery(item, query));
}

export function filterByCategory(items: readonly Gadget[], category: FilterState['category']): Gadget[] {
  return items.filter((item) => category === 'all' || item.category === category);
}

export function compareByTitle(a: Gadget, b: Gadget): number {
  return collator.compare(a.title, b.title);
}

export function compareByPriceAsc(a: Gadget, b: Gadget): number {
  return a.price - b.price;
}

export function compareByYearDesc(a: Gadget, b: Gadget): number {
  return b.releaseYear - a.releaseYear;
}

export function compareByDateDesc(a: Gadget, b: Gadget): number {
  return b.addedAt.localeCompare(a.addedAt);
}

const COMPARATORS = {
  'title-asc': compareByTitle,
  'price-asc': compareByPriceAsc,
  'price-desc': (a, b) => compareByPriceAsc(b, a),
  'year-desc': compareByYearDesc,
  'date-desc': compareByDateDesc,
} satisfies Record<SortKey, Comparator<Gadget>>;

export function getComparator(sortKey: SortKey): Comparator<Gadget> {
  return COMPARATORS[sortKey];
}

export function applyFilters(
  items: readonly Gadget[],
  { category, sort }: Pick<FilterState, 'category' | 'sort'>,
): Gadget[] {
  return filterByCategory(items, category).toSorted(getComparator(sort));
}

export function calculateStats(items: readonly Gadget[]): CatalogStats {
  const initial = { count: 0, total: 0, min: Infinity, max: -Infinity, inStock: 0 };
  const acc = items.reduce((result, item) => ({
    count: result.count + 1,
    total: result.total + item.price,
    min: Math.min(result.min, item.price),
    max: Math.max(result.max, item.price),
    inStock: result.inStock + (item.inStock ? 1 : 0),
  }), initial);

  return {
    count: acc.count,
    average: acc.count === 0 ? null : acc.total / acc.count,
    min: acc.count === 0 ? null : acc.min,
    max: acc.count === 0 ? null : acc.max,
    inStock: acc.inStock,
  };
}

function createEmptyCounts(): Record<DeviceType, number> {
  return { phone: 0, laptop: 0, headphones: 0, tablet: 0 };
}

export function countByCategory(items: readonly Gadget[]): Record<DeviceType, number> {
  return items.reduce((counts, item) => ({
    ...counts,
    [item.category]: counts[item.category] + 1,
  }), createEmptyCounts());
}

export function findById<T extends { id: string }>(items: readonly T[], id: string): T | undefined {
  return items.find((item) => item.id === id);
}

export function lookupItem(items: readonly Gadget[], id: string | null): LookupResult {
  const item = id === null ? undefined : findById(items, id);
  return item === undefined
    ? { status: 'not-found', id }
    : { status: 'found', item };
}

export function getSimilarPriceRange(price: number): PriceRange {
  const difference = price * SIMILAR_PRICE_RANGE;
  return { min: price - difference, max: price + difference };
}

export function filterByPrice(items: readonly Gadget[], { min, max }: PriceRange): Gadget[] {
  return items.filter((item) => item.price >= min && item.price <= max);
}

export function findSimilar(
  items: readonly Gadget[],
  target: Gadget,
  limit: number,
): Gadget[] {
  const getDifference = (item: Gadget): number => Math.abs(item.price - target.price);
  return items
    .filter((item) => item.id !== target.id)
    .filter((item) => getDifference(item) <= target.price * SIMILAR_PRICE_RANGE)
    .toSorted((a, b) => getDifference(a) - getDifference(b))
    .slice(0, limit);
}

export function getSuggestions(
  items: readonly Gadget[],
  query: string,
  limit: number,
): GadgetSuggestion[] {
  if (normalize(query) === '') {
    return [];
  }
  return filterByQuery(items, query)
    .slice(0, limit)
    .map(({ id, title, price }) => ({ id, title, price }));
}