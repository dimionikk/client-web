import { SORT_KEYS } from './types/filter-state.js';
import type { FilterState, SortKey } from './types/filter-state.js';
import { DEVICE_TYPES } from './types/gadget.js';
import type { DeviceType } from './types/gadget.js';

export function isDeviceType(value: string): value is DeviceType {
  return DEVICE_TYPES.some((type) => type === value);
}

export function isCategoryFilter(value: string): value is FilterState['category'] {
  return value === 'all' || isDeviceType(value);
}

export function isSortKey(value: string): value is SortKey {
  return SORT_KEYS.some((key) => key === value);
}
