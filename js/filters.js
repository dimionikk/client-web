import { requireElement } from './dom.js';
import { readText } from './form-values.js';
import { isCategoryFilter, isSortKey } from './guards.js';
import { DEFAULT_STATE } from './types/filter-state.js';
const FILTER_PARAMS = ['query', 'category', 'sort'];
function toFilterState(query, category, sort) {
    return {
        query,
        category: isCategoryFilter(category) ? category : DEFAULT_STATE.category,
        sort: isSortKey(sort) ? sort : DEFAULT_STATE.sort,
    };
}
export function readFilterState(data) {
    return toFilterState(readText(data, 'query'), readText(data, 'category'), readText(data, 'sort'));
}
export function parseFilterState(search) {
    const params = new URLSearchParams(search);
    return toFilterState(params.get('query') ?? '', params.get('category') ?? '', params.get('sort') ?? '');
}
export function writeFilterState(form, state) {
    requireElement('[name="query"]', HTMLInputElement, form).value = state.query;
    requireElement(`[name="category"][value="${state.category}"]`, HTMLInputElement, form).checked = true;
    requireElement('[name="sort"]', HTMLSelectElement, form).value = state.sort;
}
export function buildFilterSearch(state, currentSearch = '') {
    const params = new URLSearchParams(currentSearch);
    for (const name of FILTER_PARAMS) {
        params.delete(name);
    }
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
export function syncUrl(state) {
    const url = new URL(window.location.href);
    url.search = buildFilterSearch(state, url.search);
    history.replaceState(null, '', url);
}
//# sourceMappingURL=filters.js.map