import { renderCatalogState } from './catalog-view.js';
import { applyFilters, normalize } from './collection.js';
import { describeError, toListState } from './load-state.js';
import { requestWithRetry } from './retry.js';
export function needsReload({ state, data }, nextState) {
    return data.status === 'error' || normalize(nextState.query) !== normalize(state.query);
}
export function showCatalog(view, { state, data }) {
    const viewState = data.status === 'success'
        ? toListState(applyFilters(data.data, state))
        : data;
    renderCatalogState(view, viewState, state);
}
export async function loadCatalog(service, view, session, signal) {
    const { query } = session.state;
    session.data = { status: 'loading' };
    showCatalog(view, session);
    try {
        session.data = toListState(await requestWithRetry((requestSignal) => service.searchGadgets(query, requestSignal), signal));
    }
    catch (error) {
        if (signal.aborted) {
            return;
        }
        session.data = { status: 'error', ...describeError(error) };
        console.error(error);
    }
    showCatalog(view, session);
}
//# sourceMappingURL=catalog-loader.js.map