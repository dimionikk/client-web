import { SORT_KEYS } from './types/filter-state.js';
import type { FilterState, SortKey } from './types/filter-state.js';
import { DEVICE_TYPES } from './types/gadget.js';
import type { DeviceType } from './types/gadget.js';
import { RATINGS } from './types/review.js';
import type { Rating } from './types/review.js';

export function isDeviceType(value: unknown): value is DeviceType {
  return DEVICE_TYPES.some((type) => type === value);
}

export function isCategoryFilter(value: string): value is FilterState['category'] {
  return value === 'all' || isDeviceType(value);
}

export function isSortKey(value: string): value is SortKey {
  return SORT_KEYS.some((key) => key === value);
}

export function isRating(value: unknown): value is Rating {
  return RATINGS.some((rating) => rating === value);
}
