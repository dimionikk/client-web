import { renderCatalogState } from './catalog-view.js';
import type { CatalogView } from './catalog-view.js';
import { applyFilters, normalize } from './collection.js';
import type { GadgetService } from './gadget-service.js';
import { describeError, toListState } from './load-state.js';
import type { LoadState } from './load-state.js';
import { requestWithRetry } from './retry.js';
import type { FilterState } from './types/filter-state.js';
import type { Gadget } from './types/gadget.js';

export interface CatalogSession {
  state: FilterState;
  data: LoadState<readonly Gadget[]>;
}

export function needsReload({ state, data }: CatalogSession, nextState: FilterState): boolean {
  return data.status === 'error' || normalize(nextState.query) !== normalize(state.query);
}

export function showCatalog(view: CatalogView, { state, data }: CatalogSession): void {
  const viewState = data.status === 'success'
    ? toListState(applyFilters(data.data, state))
    : data;
  renderCatalogState(view, viewState, state);
}

export async function loadCatalog(
  service: GadgetService,
  view: CatalogView,
  session: CatalogSession,
  signal: AbortSignal,
): Promise<void> {
  const { query } = session.state;
  session.data = { status: 'loading' };
  showCatalog(view, session);
  try {
    session.data = toListState(await requestWithRetry(
      (requestSignal) => service.searchGadgets(query, requestSignal),
      signal,
    ));
  } catch (error) {
    if (signal.aborted) {
      return;
    }
    session.data = { status: 'error', ...describeError(error) };
    console.error(error);
  }
  showCatalog(view, session);
}
