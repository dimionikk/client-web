import { SORT_KEYS } from './collection.js';
import { categoryKeys } from './format.js';
export const DEFAULT_STATE = { query: '', category: 'all', sort: 'title-asc' };
const ALLOWED_CATEGORIES = ['all', ...categoryKeys];
export function readFilterState(form) {
    const data = new FormData(form);
    return {
        query: String(data.get('query') ?? DEFAULT_STATE.query),
        category: String(data.get('category') ?? DEFAULT_STATE.category),
        sort: String(data.get('sort') ?? DEFAULT_STATE.sort),
    };
}
export function writeFilterState(form, state) {
    form.elements.query.value = state.query;
    form.elements.category.value = state.category;
    form.elements.sort.value = state.sort;
}
function pickAllowed(value, allowed, fallback) {
    return allowed.includes(value) ? value : fallback;
}
export function parseFilterState(search) {
    const params = new URLSearchParams(search);
    return {
        query: params.get('query') ?? DEFAULT_STATE.query,
        category: pickAllowed(params.get('category'), ALLOWED_CATEGORIES, DEFAULT_STATE.category),
        sort: pickAllowed(params.get('sort'), SORT_KEYS, DEFAULT_STATE.sort),
    };
}
export function buildFilterSearch(state) {
    const params = new URLSearchParams();
    if (state.query.trim() !== '') {
        params.set('query', state.query.trim());
    }
    if (state.category !== DEFAULT_STATE.category) {
        params.set('category', state.category);
    }
    if (state.sort !== DEFAULT_STATE.sort) {
        params.set('sort', state.sort);
    }
    return params.toString();
}
//# sourceMappingURL=filters.js.map