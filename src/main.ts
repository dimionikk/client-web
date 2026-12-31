import { handleActionClick } from './actions.js';
import {
  filterCatalog,
  handlePaginationClick,
  openCatalog,
  resetCatalog,
  restoreCatalog,
  retryCatalog,
  searchCatalog,
} from './catalog-loader.js';
import type { CatalogView } from './catalog-view.js';
import { createService } from './create-service.js';
import { debounce } from './debounce.js';
import { requireElement } from './dom.js';
import { connectHeader } from './header.js';
import { loadHeader } from './load-header.js';
import { showNotice } from './notice.js';
import { showSelection } from './selection-view.js';
import { getLocalStorage } from './storage.js';

const SEARCH_DELAY_MS = 250;

const form = requireElement('#filter-form', HTMLFormElement);

const catalog = requireElement('#catalog', HTMLElement);
await loadHeader();
const store = connectHeader(getLocalStorage());

const view: CatalogView = {
  form,
  searchField: requireElement('#search', HTMLInputElement, form),
  title: requireElement('#catalog-title', HTMLHeadingElement),
  list: requireElement('#device-list', HTMLUListElement),
  pagination: requireElement('#pagination', HTMLElement),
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
  getSelection: store.getSelection,
};

showNotice(requireElement('#page-notice', HTMLParagraphElement));

const session = openCatalog(createService(new URL(window.location.href)), view);
const searchLater = debounce(() => {
  searchCatalog(session);
}, SEARCH_DELAY_MS);

form.addEventListener('input', (event) => {
  if (event.target === view.searchField) {
    searchLater();
  }
});

form.addEventListener('change', (event) => {
  if (event.target !== view.searchField) {
    filterCatalog(session);
  }
});

form.addEventListener('submit', (event) => {
  event.preventDefault();
});
form.addEventListener('reset', () => {
  resetCatalog(session);
});
view.retryButton.addEventListener('click', () => {
  retryCatalog(session);
});
view.pagination.addEventListener('click', (event) => {
  handlePaginationClick(event, session);
});
catalog.addEventListener('click', (event) => {
  handleActionClick(event, catalog, store);
});
store.subscribe((selection) => {
  showSelection(catalog, selection);
});
window.addEventListener('popstate', () => {
  restoreCatalog(session);
});
