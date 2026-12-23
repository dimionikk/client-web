import { SORT_KEYS } from './types/filter-state.js';
import { DEVICE_TYPES } from './types/gadget.js';
export function isDeviceType(value) {
    return DEVICE_TYPES.some((type) => type === value);
}
export function isCategoryFilter(value) {
    return value === 'all' || isDeviceType(value);
}
export function isSortKey(value) {
    return SORT_KEYS.some((key) => key === value);
}
//# sourceMappingURL=guards.js.map