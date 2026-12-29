import { NOT_FOUND_TITLE, renderDetails, renderNotFound } from './details.js';
import { updatePageMeta, updatePageTitle } from './page-meta.js';
import { addProductData } from './structured-data.js';
const LOADING_TEXT = 'Завантаження…';
const LOADING_TITLE = 'Пристрій з каталогу';
const ERROR_TITLE = 'Не вдалося завантажити пристрій';
function showTitle({ title, breadcrumb }, text) {
    title.textContent = text;
    updatePageTitle(text, breadcrumb);
}
function renderLoading(view) {
    view.container.replaceChildren();
    view.status.textContent = LOADING_TEXT;
    showTitle(view, LOADING_TITLE);
}
function renderError(view, { message, canRetry }) {
    view.container.replaceChildren();
    view.errorMessage.textContent = message;
    view.retryButton.hidden = !canRetry;
    view.error.hidden = false;
    showTitle(view, ERROR_TITLE);
}
export function renderDetailsState(view, state) {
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
            const unreachable = state;
            throw new Error(`Невідомий стан ${JSON.stringify(unreachable)}`);
        }
    }
}
//# sourceMappingURL=details-view.js.map