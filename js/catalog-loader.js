import { renderCatalog, renderLoadError } from './catalog.js';
import { applyFilters, calculateStats, countByCategory, normalize } from './collection.js';
import { REQUEST_TIMEOUT_MS } from './config.js';
import { getLoadErrorText, isAbortError } from './errors.js';
import { formatFoundCount } from './format.js';
import { withTimeout } from './latest-request.js';
import { clearStats, renderStats } from './stats.js';
const LOADING_TEXT = 'Завантаження…';
const FAILED_TEXT = 'Не вдалося завантажити каталог.';
export function needsReload({ state, data }, nextState) {
    return data.status === 'failed' || normalize(nextState.query) !== normalize(state.query);
}
function showLoading({ list, status }) {
    list.setAttribute('aria-busy', 'true');
    status.textContent = LOADING_TEXT;
}
function showError({ list, status, statsList }, error) {
    renderLoadError(list, getLoadErrorText(error));
    clearStats(statsList);
    list.removeAttribute('aria-busy');
    status.textContent = FAILED_TEXT;
}
export function showCatalog(page, { state, data }) {
    if (data.status !== 'ready') {
        return;
    }
    const items = applyFilters(data.items, state);
    renderCatalog(page.list, items, page.template, {
        query: state.query,
        category: state.category,
        favorites: page.favorites,
        compared: page.compared,
    });
    renderStats(page.statsList, calculateStats(items), countByCategory(items));
    page.list.removeAttribute('aria-busy');
    page.status.textContent = formatFoundCount(items.length);
}
export async function loadCatalog(service, page, session, signal) {
    session.data = { status: 'loading' };
    showLoading(page);
    try {
        const items = await service.searchGadgets(session.state.query, withTimeout(signal, REQUEST_TIMEOUT_MS));
        session.data = { status: 'ready', items };
        showCatalog(page, session);
    }
    catch (error) {
        if (isAbortError(error) && signal.aborted) {
            return;
        }
        session.data = { status: 'failed' };
        showError(page, error);
        console.error(error);
    }
}
//# sourceMappingURL=catalog-loader.js.map