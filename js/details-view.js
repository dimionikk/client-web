import { NOT_FOUND_TITLE, renderDetails, renderNotFound, updatePageMeta } from './details.js';
const LOADING_TEXT = 'Завантаження…';
const LOADING_TITLE = 'Пристрій';
const ERROR_TITLE = 'Не вдалося завантажити пристрій';
function renderLoading({ container, status, breadcrumb }) {
    container.replaceChildren();
    status.textContent = LOADING_TEXT;
    updatePageMeta(LOADING_TITLE, breadcrumb);
}
function renderError(view, { message, canRetry }) {
    view.container.replaceChildren();
    view.errorMessage.textContent = message;
    view.retryButton.hidden = !canRetry;
    view.error.hidden = false;
    updatePageMeta(ERROR_TITLE, view.breadcrumb);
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
            const unreachable = state;
            throw new Error(`Невідомий стан ${JSON.stringify(unreachable)}`);
        }
    }
}
//# sourceMappingURL=details-view.js.map