import { COMPARE_LIMIT } from './config.js';
import { requireElement } from './dom.js';
import { formatCompareLimit } from './format.js';
import { readSelectedId, showCompareStatus, showSaveResult } from './selection-view.js';
import { canCompare, clearCompared, toggleCompared, toggleFavorite } from './selection.js';
export const PAGE_ACTIONS = ['favorite', 'compare', 'clear-compared', 'toggle-description'];
const CLEARED_TEXT = 'Список порівняння очищено';
export function isPageAction(value) {
    return PAGE_ACTIONS.some((action) => action === value);
}
function changeFavorite(root, store, id) {
    showSaveResult(root, store.change(toggleFavorite(store.getSelection(), id)));
}
function changeCompared(root, store, id) {
    const selection = store.getSelection();
    if (!canCompare(selection.compared, id)) {
        showCompareStatus(root, formatCompareLimit(COMPARE_LIMIT));
        return;
    }
    showSaveResult(root, store.change(toggleCompared(selection, id)));
}
function emptyCompared(root, store) {
    showSaveResult(root, store.change(clearCompared(store.getSelection())));
    showCompareStatus(root, CLEARED_TEXT).focus();
}
function toggleDescription(button) {
    const card = button.closest('.device-card');
    if (card === null) {
        return;
    }
    const description = requireElement('.device-card__description', HTMLParagraphElement, card);
    const expanded = button.getAttribute('aria-expanded') === 'true';
    button.setAttribute('aria-expanded', String(!expanded));
    button.textContent = expanded ? 'Показати опис' : 'Сховати опис';
    description.hidden = expanded;
}
function runAction(action, button, root, store) {
    switch (action) {
        case 'favorite':
            changeFavorite(root, store, readSelectedId(button));
            break;
        case 'compare':
            changeCompared(root, store, readSelectedId(button));
            break;
        case 'clear-compared':
            emptyCompared(root, store);
            break;
        case 'toggle-description':
            toggleDescription(button);
            break;
        default: {
            const unreachable = action;
            throw new Error(`Невідома дія ${String(unreachable)}`);
        }
    }
}
export function handleActionClick(event, root, store) {
    if (!(event.target instanceof Element)) {
        return;
    }
    const button = event.target.closest('[data-action]');
    if (!(button instanceof HTMLButtonElement) || !root.contains(button)) {
        return;
    }
    const action = button.dataset.action;
    if (isPageAction(action)) {
        runAction(action, button, root, store);
    }
}
//# sourceMappingURL=actions.js.map