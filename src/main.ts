import { devices } from './data.js';
import { requireElement } from './dom.js';
import { renderCatalog } from './catalog.js';
import { handleCatalogClick } from './actions.js';
import type { CardActionContext } from './actions.js';
import { applyFilters, calculateStats, countByCategory } from './collection.js';
import { renderStats } from './stats.js';
import { DEFAULT_STATE } from './types/filter-state.js';
import type { FilterState } from './types/filter-state.js';
import {
  buildFilterSearch,
  parseFilterState,
  readFilterState,
  writeFilterState,
} from './filters.js';
import { debounce } from './debounce.js';
import { formatFoundCount } from './format.js';

const SEARCH_DELAY_MS = 250;

const form = requireElement('#filter-form', HTMLFormElement);
const list = requireElement('#device-list', HTMLUListElement);
const template = requireElement('#device-card-template', HTMLTemplateElement);
const favoritesCounter = requireElement('#favorites-counter', HTMLParagraphElement);
const compareStatus = requireElement('#compare-status', HTMLParagraphElement);
const statsList = requireElement('#stats-list', HTMLDListElement);
const status = requireElement('#catalog-status', HTMLParagraphElement);
const searchField = requireElement('#search', HTMLInputElement, form);

let state: FilterState = parseFilterState(window.location.search);
const cardActions: CardActionContext = {
  favorites: new Set(),
  compared: new Set(),
  favoritesCounter,
  compareStatus,
};

function syncUrl(): void {
  const url = new URL(window.location.href);
  url.search = buildFilterSearch(state);
  history.replaceState(null, '', url);
}

function update(): void {
  const items = applyFilters(devices, state);
  renderCatalog(list, items, template, {
    query: state.query,
    category: state.category,
    favorites: cardActions.favorites,
    compared: cardActions.compared,
    total: devices.length,
  });
  renderStats(statsList, calculateStats(items), countByCategory(items));
  status.textContent = formatFoundCount(items.length);
  syncUrl();
}

function setState(nextState: FilterState): void {
  state = nextState;
  update();
}

function applyForm(): void {
  setState(readFilterState(new FormData(form)));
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
  setState(DEFAULT_STATE);
  if (document.activeElement === document.body) {
    searchField.focus();
  }
});

list.addEventListener('click', (event) => handleCatalogClick(event, list, cardActions));

writeFilterState(form, state);
update();
