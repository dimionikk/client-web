import { createCard } from './card.js';
import type { CardView } from './card.js';
import { calculateStats, countByCategory, normalize } from './collection.js';
import { formatFoundCount, formatNoResults } from './format.js';
import type { ErrorInfo, LoadState } from './load-state.js';
import { clearStats, renderStats } from './stats.js';
import type { FilterState } from './types/filter-state.js';
import type { Gadget } from './types/gadget.js';

export interface CatalogView extends Omit<CardView, 'query'> {
  list: HTMLUListElement;
  cardTemplate: HTMLTemplateElement;
  skeletonTemplate: HTMLTemplateElement;
  status: HTMLElement;
  statsList: HTMLElement;
  empty: HTMLElement;
  emptyMessage: HTMLElement;
  resetButton: HTMLButtonElement;
  error: HTMLElement;
  errorMessage: HTMLElement;
  retryButton: HTMLButtonElement;
}

const SKELETON_COUNT = 6;
const LOADING_TEXT = 'Завантаження…';
const EMPTY_TEXT = 'Нічого не знайдено';
const EMPTY_CATALOG_TEXT = 'У каталозі поки немає пристроїв.';

function renderLoading({ list, skeletonTemplate, status }: CatalogView): void {
  const skeletons = Array.from(
    { length: SKELETON_COUNT },
    () => document.importNode(skeletonTemplate.content, true),
  );
  list.replaceChildren(...skeletons);
  status.textContent = LOADING_TEXT;
}

function renderItemsStats({ statsList }: CatalogView, items: readonly Gadget[]): void {
  renderStats(statsList, calculateStats(items), countByCategory(items));
}

function renderItems(view: CatalogView, items: readonly Gadget[], query: string): void {
  const cards = items.map((item) => createCard(item, view.cardTemplate, { ...view, query }));
  view.list.replaceChildren(...cards);
  view.status.textContent = formatFoundCount(items.length);
  renderItemsStats(view, items);
}

function renderEmpty(view: CatalogView, { query, category }: FilterState): void {
  const hasFilters = normalize(query) !== '' || category !== 'all';
  view.list.replaceChildren();
  view.emptyMessage.textContent = hasFilters ? formatNoResults(query, category) : EMPTY_CATALOG_TEXT;
  view.resetButton.hidden = !hasFilters;
  view.empty.hidden = false;
  view.status.textContent = EMPTY_TEXT;
  renderItemsStats(view, []);
}

function renderError(view: CatalogView, { message, canRetry }: ErrorInfo): void {
  view.list.replaceChildren();
  view.errorMessage.textContent = message;
  view.retryButton.hidden = !canRetry;
  view.error.hidden = false;
  view.status.textContent = '';
  clearStats(view.statsList);
}

export function renderCatalogState(
  view: CatalogView,
  state: LoadState<readonly Gadget[]>,
  filters: FilterState,
): void {
  view.list.setAttribute('aria-busy', String(state.status === 'loading'));
  view.empty.hidden = true;
  view.error.hidden = true;

  switch (state.status) {
    case 'loading':
      renderLoading(view);
      break;
    case 'success':
      renderItems(view, state.data, filters.query);
      break;
    case 'empty':
      renderEmpty(view, filters);
      break;
    case 'error':
      renderError(view, state);
      break;
    default: {
      const unreachable: never = state;
      throw new Error(`Невідомий стан ${JSON.stringify(unreachable)}`);
    }
  }
}
