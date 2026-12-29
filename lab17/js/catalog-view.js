import { createCard } from './card.js';
import { buildCatalogUrl, buildWhere } from './catalog-query.js';
import { calculateStats, countByCategory } from './collection.js';
import { formatNoResults, formatPageStatus } from './format.js';
import { renderPagination } from './pagination-view.js';
import { clearStats, renderStats } from './stats.js';
const SKELETON_COUNT = 6;
const LOADING_TEXT = 'Завантаження…';
const EMPTY_TEXT = 'Нічого не знайдено';
const EMPTY_CATALOG_TEXT = 'У каталозі поки немає пристроїв.';
function renderLoading({ list, skeletonTemplate, status }) {
    const skeletons = Array.from({ length: SKELETON_COUNT }, () => document.importNode(skeletonTemplate.content, true));
    list.replaceChildren(...skeletons);
    status.textContent = LOADING_TEXT;
}
function renderItemsStats({ statsList }, items) {
    renderStats(statsList, calculateStats(items), countByCategory(items));
}
function renderPage(view, page, query) {
    const cardView = { ...view, query: query.query, photoPriority: 'high' };
    const cards = page.data.map((item, index) => createCard(item, view.cardTemplate, cardView, index));
    view.list.replaceChildren(...cards);
    view.status.textContent = formatPageStatus(page);
    renderItemsStats(view, page.data);
    renderPagination(view.pagination, page, (number) => buildCatalogUrl({ ...query, page: number }, window.location.href).href);
}
function renderEmpty(view, query) {
    const hasFilters = buildWhere(query) !== null;
    view.list.replaceChildren();
    view.emptyMessage.textContent = hasFilters ? formatNoResults(query) : EMPTY_CATALOG_TEXT;
    view.resetButton.hidden = !hasFilters;
    view.empty.hidden = false;
    view.status.textContent = EMPTY_TEXT;
    renderItemsStats(view, []);
}
function renderError(view, { message, canRetry }) {
    view.list.replaceChildren();
    view.errorMessage.textContent = message;
    view.retryButton.hidden = !canRetry;
    view.error.hidden = false;
    view.status.textContent = '';
    clearStats(view.statsList);
}
export function renderCatalogState(view, state, query) {
    view.list.setAttribute('aria-busy', String(state.status === 'loading'));
    view.empty.hidden = true;
    view.error.hidden = true;
    view.pagination.hidden = true;
    switch (state.status) {
        case 'loading':
            renderLoading(view);
            break;
        case 'success':
            renderPage(view, state.data, query);
            break;
        case 'empty':
            renderEmpty(view, query);
            break;
        case 'error':
            renderError(view, state);
            break;
        default: {
            const unreachable = state;
            throw new Error(`Невідомий стан ${JSON.stringify(unreachable)}`);
        }
    }
}
//# sourceMappingURL=catalog-view.js.map