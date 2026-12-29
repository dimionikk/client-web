import type { DetailsData } from './details-loader.js';
import { NOT_FOUND_TITLE, renderDetails, renderNotFound } from './details.js';
import type { DetailsTarget } from './details.js';
import type { ErrorInfo, LoadState } from './load-state.js';
import { updatePageMeta, updatePageTitle } from './page-meta.js';
import { addProductData } from './structured-data.js';

export interface DetailsView extends DetailsTarget {
  title: HTMLElement;
  status: HTMLElement;
  breadcrumb: HTMLElement;
  notFoundTemplate: HTMLTemplateElement;
  error: HTMLElement;
  errorMessage: HTMLElement;
  retryButton: HTMLButtonElement;
}

export type DetailsState =
  | Exclude<LoadState<DetailsData>, { status: 'empty' }>
  | { status: 'not-found' };

const LOADING_TEXT = 'Завантаження…';
const LOADING_TITLE = 'Пристрій з каталогу';
const ERROR_TITLE = 'Не вдалося завантажити пристрій';

function showTitle({ title, breadcrumb }: DetailsView, text: string): void {
  title.textContent = text;
  updatePageTitle(text, breadcrumb);
}

function renderLoading(view: DetailsView): void {
  view.container.replaceChildren();
  view.status.textContent = LOADING_TEXT;
  showTitle(view, LOADING_TITLE);
}

function renderError(view: DetailsView, { message, canRetry }: ErrorInfo): void {
  view.container.replaceChildren();
  view.errorMessage.textContent = message;
  view.retryButton.hidden = !canRetry;
  view.error.hidden = false;
  showTitle(view, ERROR_TITLE);
}

export function renderDetailsState(view: DetailsView, state: DetailsState): void {
  view.container.setAttribute('aria-busy', String(state.status === 'loading'));
  view.status.textContent = '';
  view.error.hidden = true;

  switch (state.status) {
    case 'loading':
      renderLoading(view);
      break;
    case 'success':
      renderDetails(state.data, view);
      showTitle(view, state.data.item.title);
      updatePageMeta(state.data.item);
      addProductData(state.data.item);
      break;
    case 'not-found':
      renderNotFound(view.container, view.notFoundTemplate);
      showTitle(view, NOT_FOUND_TITLE);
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
