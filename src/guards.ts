import { SORT_KEYS } from './types/catalog-query.js';
import type { CatalogQuery, SortKey } from './types/catalog-query.js';
import { DEVICE_TYPES } from './types/gadget.js';
import type { DeviceType } from './types/gadget.js';
import { RATINGS } from './types/review.js';
import type { Rating } from './types/review.js';
import { THEMES } from './types/theme.js';
import type { Theme } from './types/theme.js';

export function isDeviceType(value: unknown): value is DeviceType {
  return DEVICE_TYPES.some((type) => type === value);
}

export function isCategoryFilter(value: string): value is CatalogQuery['category'] {
  return value === 'all' || isDeviceType(value);
}

export function isSortKey(value: string): value is SortKey {
  return SORT_KEYS.some((key) => key === value);
}

export function isRating(value: unknown): value is Rating {
  return RATINGS.some((rating) => rating === value);
}

export function isTheme(value: unknown): value is Theme {
  return THEMES.some((theme) => theme === value);
}
