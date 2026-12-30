import { createCard } from './card.js';
import { buildCatalogUrl, buildWhere } from './catalog-query.js';
import { calculateStats, countByCategory } from './collection.js';
import { formatNoResults, formatPageStatus } from './format.js';
import { renderPagination } from './pagination-view.js';
import { showPressedButtons } from './selection-view.js';
import { clearStats, renderStats } from './stats.js';
const SKELETON_COUNT = 6;
const LOADING_TEXT = 'Завантаження…';
const EMPTY_TEXT = 'Нічого не знайдено';
const EMPTY_CATALOG_TEXT = 'У каталозі поки немає пристроїв.';
function readCardId(item) {
    return item.querySelector('.device-card')?.dataset.id ?? '';
}
function renderCards(list, items) {
    const shownItems = new Map(Array.from(list.children, (item) => [readCardId(item), item]));
    const nextItems = items.map((item) => {
        const shownItem = shownItems.get(readCardId(item));
        if (shownItem === undefined) {
            return item;
        }
        shownItem.replaceChildren(...item.children);
        return shownItem;
    });
    list.replaceChildren(...nextItems);
}
function renderLoading({ list, skeletonTemplate, status }) {
    status.textContent = LOADING_TEXT;
    if (list.querySelector('[data-id]') !== null) {
        return;
    }
    const skeletons = Array.from({ length: SKELETON_COUNT }, () => document.importNode(skeletonTemplate.content, true));
    list.replaceChildren(...skeletons);
}
function renderItemsStats({ statsList }, items) {
    renderStats(statsList, calculateStats(items), countByCategory(items));
}
function renderPage(view, page, query) {
    const cardView = { query: query.query, photoPriority: 'high' };
    const cards = page.data.map((item, index) => createCard(item, view.cardTemplate, cardView, index));
    renderCards(view.list, cards);
    showPressedButtons(view.list, view.getSelection());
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
    const isLoading = state.status === 'loading';
    view.list.setAttribute('aria-busy', String(isLoading));
    view.empty.hidden = true;
    view.error.hidden = true;
    view.pagination.inert = isLoading;
    if (!isLoading) {
        view.pagination.hidden = true;
    }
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