import { handleCatalogClick } from './actions.js';
import type { CardActionContext } from './actions.js';
import { loadCatalog, needsReload, showCatalog } from './catalog-loader.js';
import type { CatalogSession } from './catalog-loader.js';
import type { CatalogView } from './catalog-view.js';
import { debounce } from './debounce.js';
import { requireElement } from './dom.js';
import { parseFilterState, readFilterState, syncUrl, writeFilterState } from './filters.js';
import { createLatestRequest } from './latest-request.js';
import { createMockService, readMockOptions } from './mock-service.js';
import { createRetryingService } from './retry-service.js';
import { DEFAULT_STATE } from './types/filter-state.js';
import type { FilterState } from './types/filter-state.js';

const SEARCH_DELAY_MS = 250;

const service = createRetryingService(createMockService(readMockOptions(window.location.search)));
const nextSignal = createLatestRequest();

const form = requireElement('#filter-form', HTMLFormElement);
const searchField = requireElement('#search', HTMLInputElement, form);
const list = requireElement('#device-list', HTMLUListElement);

const cardActions: CardActionContext = {
  favorites: new Set(),
  compared: new Set(),
  favoritesCounter: requireElement('#favorites-counter', HTMLParagraphElement),
  compareStatus: requireElement('#compare-status', HTMLParagraphElement),
};

const view: CatalogView = {
  list,
  cardTemplate: requireElement('#device-card-template', HTMLTemplateElement),
  skeletonTemplate: requireElement('#skeleton-card-template', HTMLTemplateElement),
  status: requireElement('#catalog-status', HTMLParagraphElement),
  statsList: requireElement('#stats-list', HTMLDListElement),
  empty: requireElement('#catalog-empty', HTMLDivElement),
  emptyMessage: requireElement('#catalog-empty-message', HTMLParagraphElement),
  resetButton: requireElement('#catalog-reset', HTMLButtonElement),
  error: requireElement('#catalog-error', HTMLDivElement),
  errorMessage: requireElement('#catalog-error-message', HTMLParagraphElement),
  retryButton: requireElement('#catalog-retry', HTMLButtonElement),
  favorites: cardActions.favorites,
  compared: cardActions.compared,
};

const session: CatalogSession = {
  state: parseFilterState(window.location.search),
  data: { status: 'loading' },
};

function reload(state: FilterState): void {
  session.state = state;
  syncUrl(state);
  void loadCatalog(service, view, session, nextSignal());
}

function applyForm(): void {
  const state = readFilterState(new FormData(form));
  if (needsReload(session, state)) {
    reload(state);
    return;
  }
  session.state = state;
  syncUrl(state);
  showCatalog(view, session);
}

const applyFormLater = debounce(applyForm, SEARCH_DELAY_MS);

form.addEventListener('input', (event) => {
  if (event.target === searchField) {
    applyFormLater();
  }
});

form.addEventListener('change', (event) => {
  if (event.target !== searchField) {
    applyForm();
  }
});

form.addEventListener('submit', (event) => {
  event.preventDefault();
});

form.addEventListener('reset', () => {
  if (document.activeElement === view.resetButton) {
    searchField.focus();
  }
  reload(DEFAULT_STATE);
});

view.retryButton.addEventListener('click', () => {
  view.status.focus();
  reload(readFilterState(new FormData(form)));
});

list.addEventListener('click', (event) => handleCatalogClick(event, list, cardActions));

writeFilterState(form, session.state);
reload(session.state);
