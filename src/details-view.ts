import type { DetailsData } from './details-loader.js';
import { NOT_FOUND_TITLE, renderDetails, renderNotFound, updatePageMeta } from './details.js';
import type { DetailsTarget } from './details.js';
import type { ErrorInfo, LoadState } from './load-state.js';

export interface DetailsView extends DetailsTarget {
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
const LOADING_TITLE = 'Пристрій';
const ERROR_TITLE = 'Не вдалося завантажити пристрій';

function renderLoading({ container, status, breadcrumb }: DetailsView): void {
  container.replaceChildren();
  status.textContent = LOADING_TEXT;
  updatePageMeta(LOADING_TITLE, breadcrumb);
}

function renderError(view: DetailsView, { message, canRetry }: ErrorInfo): void {
  view.container.replaceChildren();
  view.errorMessage.textContent = message;
  view.retryButton.hidden = !canRetry;
  view.error.hidden = false;
  updatePageMeta(ERROR_TITLE, view.breadcrumb);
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
      updatePageMeta(state.data.item.title, view.breadcrumb);
      break;
    case 'not-found':
      renderNotFound(view.container, view.notFoundTemplate);
      updatePageMeta(NOT_FOUND_TITLE, view.breadcrumb);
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
