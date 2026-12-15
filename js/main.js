import { devices } from './data.js';
import { requireElement } from './dom.js';
import { renderCatalog } from './catalog.js';
import { handleCatalogClick } from './actions.js';
import { applyFilters, calculateStats, countByCategory } from './collection.js';
import { renderStats } from './stats.js';
import { DEFAULT_STATE, readFilterState } from './filters.js';
import { debounce } from './debounce.js';
import { formatFoundCount } from './format.js';

const SEARCH_DELAY_MS = 250;

const form = requireElement('#filter-form');
const list = requireElement('#device-list');
const template = requireElement('#device-card-template');
const favoritesCounter = requireElement('#favorites-counter');
const statsList = requireElement('#stats-list');
const status = requireElement('#catalog-status');
const searchField = requireElement('#search', form);

let state = readFilterState(form);
const favorites = new Set();

function update() {
  const items = applyFilters(devices, state);
  renderCatalog(list, items, template, {
    query: state.query,
    category: state.category,
    favorites,
    total: devices.length,
  });
  renderStats(statsList, calculateStats(items), countByCategory(items));
  status.textContent = formatFoundCount(items.length);
}

function setState(nextState) {
  state = nextState;
  update();
}

const applySearchLater = debounce(() => setState(readFilterState(form)), SEARCH_DELAY_MS);

form.addEventListener('input', (event) => {
  if (event.target.name === 'query') {
    applySearchLater();
  }
});

form.addEventListener('change', (event) => {
  if (event.target.name !== 'query') {
    setState(readFilterState(form));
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

list.addEventListener('click', (event) => handleCatalogClick(event, favorites, favoritesCounter));

update();