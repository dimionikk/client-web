import { buildCatalogUrl, hasSameFilters, readCatalogQuery, } from './catalog-query.js';
import { renderCatalogState } from './catalog-view.js';
import { fillFilterForm, readQueryFromForm } from './filter-form.js';
import { createLatestRequest } from './latest-request.js';
import { describeError, toPageState } from './load-state.js';
import { updateWithTransition } from './motion.js';
import { readLinkTarget } from './pagination-view.js';
import { DEFAULT_QUERY } from './types/catalog-query.js';
function updateAddress(query, action) {
    const url = buildCatalogUrl(query, window.location.href);
    if (action === 'keep' || url.href === window.location.href) {
        return;
    }
    if (action === 'push') {
        history.pushState(null, '', url);
    }
    else {
        history.replaceState(null, '', url);
    }
}
async function showPage(session, page, signal) {
    const { view, query, isFirstLoad } = session;
    session.isFirstLoad = false;
    if (isFirstLoad) {
        renderCatalogState(view, toPageState(page), query);
        return;
    }
    await updateWithTransition(() => {
        if (!signal.aborted) {
            view.list.classList.remove('device-list--entrance');
            renderCatalogState(view, toPageState(page), query);
        }
    });
}
async function loadCatalog(session, query, action) {
    const { service, view } = session;
    const signal = session.nextSignal();
    session.query = query;
    updateAddress(query, action);
    renderCatalogState(view, { status: 'loading' }, query);
    try {
        const page = await service.getPage(query, signal);
        session.query = { ...query, page: page.page };
        if (page.page !== query.page) {
            updateAddress(session.query, 'replace');
        }
        await showPage(session, page, signal);
    }
    catch (error) {
        if (signal.aborted) {
            return;
        }
        renderCatalogState(view, { status: 'error', ...describeError(error) }, query);
        console.error(error);
    }
}
export function openCatalog(service, view) {
    const query = readCatalogQuery(new URLSearchParams(window.location.search));
    const session = { service, view, nextSignal: createLatestRequest(), query, isFirstLoad: true };
    fillFilterForm(view.form, query);
    void loadCatalog(session, query, 'replace');
    return session;
}
export function searchCatalog(session) {
    const query = readQueryFromForm(session.view.form);
    if (!hasSameFilters(query, session.query)) {
        void loadCatalog(session, query, 'replace');
    }
}
export function filterCatalog(session) {
    const query = readQueryFromForm(session.view.form);
    fillFilterForm(session.view.form, query);
    if (!hasSameFilters(query, session.query)) {
        void loadCatalog(session, query, 'push');
    }
}
export function resetCatalog(session) {
    const { searchField, resetButton } = session.view;
    if (document.activeElement === resetButton) {
        searchField.focus();
    }
    void loadCatalog(session, DEFAULT_QUERY, 'push');
}
export function restoreCatalog(session) {
    const query = readCatalogQuery(new URLSearchParams(window.location.search));
    if (hasSameFilters(query, session.query) && query.page === session.query.page) {
        return;
    }
    fillFilterForm(session.view.form, query);
    void loadCatalog(session, query, 'keep');
}
export function retryCatalog(session) {
    session.view.status.focus();
    void loadCatalog(session, session.query, 'keep');
}
export function handlePaginationClick(event, session) {
    const target = readLinkTarget(event);
    if (target === null) {
        return;
    }
    event.preventDefault();
    void loadCatalog(session, readCatalogQuery(target.searchParams), 'push');
    session.view.title.focus();
}
//# sourceMappingURL=catalog-loader.js.map