import type { CatalogStats } from './collection.js';
import { requireElement } from './dom.js';
import { formatAveragePrice, formatCategory, formatPrice } from './format.js';
import { DEVICE_TYPES } from './types/gadget.js';
import type { DeviceType } from './types/gadget.js';

type StatName = 'count' | 'average' | 'min' | 'max' | 'in-stock' | 'categories';

const EMPTY_VALUE = '–';

function formatOrDash(value: number | null, format: (value: number) => string): string {
  return value === null ? EMPTY_VALUE : format(value);
}

function formatCategoryCounts(counts: Record<DeviceType, number>): string {
  const parts = DEVICE_TYPES.filter((category) => counts[category] > 0).map(
    (category) => `${formatCategory(category)}: ${String(counts[category])}`,
  );
  return parts.length === 0 ? EMPTY_VALUE : parts.join(', ');
}

function setStat(list: HTMLElement, name: StatName, text: string): void {
  requireElement(`[data-stat="${name}"]`, HTMLElement, list).textContent = text;
}

export function renderStats(
  list: HTMLElement,
  stats: CatalogStats,
  counts: Record<DeviceType, number>,
): void {
  setStat(list, 'count', String(stats.count));
  setStat(list, 'average', formatOrDash(stats.average, formatAveragePrice));
  setStat(list, 'min', formatOrDash(stats.min, formatPrice));
  setStat(list, 'max', formatOrDash(stats.max, formatPrice));
  setStat(list, 'in-stock', String(stats.inStock));
  setStat(list, 'categories', formatCategoryCounts(counts));
}

export function clearStats(list: HTMLElement): void {
  for (const value of list.querySelectorAll('[data-stat]')) {
    value.textContent = EMPTY_VALUE;
  }
}
