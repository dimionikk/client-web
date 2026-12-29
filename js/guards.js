import { SORT_KEYS } from './types/catalog-query.js';
import { DEVICE_TYPES } from './types/gadget.js';
import { RATINGS } from './types/review.js';
import { THEMES } from './types/theme.js';
export function isDeviceType(value) {
    return DEVICE_TYPES.some((type) => type === value);
}
export function isCategoryFilter(value) {
    return value === 'all' || isDeviceType(value);
}
export function isSortKey(value) {
    return SORT_KEYS.some((key) => key === value);
}
export function isRating(value) {
    return RATINGS.some((rating) => rating === value);
}
export function isTheme(value) {
    return THEMES.some((theme) => theme === value);
}
//# sourceMappingURL=guards.js.map