import { renderCatalog, renderLoadError } from './catalog.js';
import { applyFilters, calculateStats, countByCategory, normalize } from './collection.js';
import { formatFoundCount } from './format.js';
import type { GadgetService } from './gadget-service.js';
import { clearStats, renderStats } from './stats.js';
import type { FilterState } from './types/filter-state.js';
import type { Gadget } from './types/gadget.js';

export type CatalogData =
  | { status: 'loading' }
  | { status: 'ready'; items: readonly Gadget[] }
  | { status: 'failed' };

export interface CatalogSession {
  state: FilterState;
  data: CatalogData;
}

export interface CatalogPage {
  list: HTMLUListElement;
  template: HTMLTemplateElement;
  status: HTMLElement;
  statsList: HTMLElement;
  favorites: ReadonlySet<number>;
  compared: ReadonlySet<number>;
}

const LOADING_TEXT = 'Завантаження…';
const FAILED_TEXT = 'Не вдалося завантажити каталог.';

export function needsReload({ state, data }: CatalogSession, nextState: FilterState): boolean {
  return data.status === 'failed' || normalize(nextState.query) !== normalize(state.query);
}

function showLoading({ list, status }: CatalogPage): void {
  list.setAttribute('aria-busy', 'true');
  status.textContent = LOADING_TEXT;
}

function showError({ list, status, statsList }: CatalogPage): void {
  renderLoadError(list);
  clearStats(statsList);
  list.removeAttribute('aria-busy');
  status.textContent = FAILED_TEXT;
}

export function showCatalog(page: CatalogPage, { state, data }: CatalogSession): void {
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

export async function loadCatalog(
  service: GadgetService,
  page: CatalogPage,
  session: CatalogSession,
): Promise<void> {
  session.data = { status: 'loading' };
  showLoading(page);
  try {
    const items = await service.searchGadgets(session.state.query);
    session.data = { status: 'ready', items };
    showCatalog(page, session);
  } catch (error) {
    session.data = { status: 'failed' };
    showError(page);
    console.error(error);
  }
}
