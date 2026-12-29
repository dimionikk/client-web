import { COMPARE_LIMIT } from './config.js';
import { requireElement } from './dom.js';
import { formatCompareCount, formatCompareLimit, formatFavoritesCount } from './format.js';
export const CARD_ACTIONS = ['favorite', 'toggle-description', 'compare'];
export function isCardAction(value) {
    return CARD_ACTIONS.some((action) => action === value);
}
export function canCompare(compared, id) {
    return compared.has(id) || compared.size < COMPARE_LIMIT;
}
function toggleSelection(button, selected, id) {
    if (selected.has(id)) {
        selected.delete(id);
    }
    else {
        selected.add(id);
    }
    button.setAttribute('aria-pressed', String(selected.has(id)));
}
function toggleCompare(button, compared, id) {
    if (!canCompare(compared, id)) {
        return formatCompareLimit(COMPARE_LIMIT);
    }
    toggleSelection(button, compared, id);
    return formatCompareCount(compared.size, COMPARE_LIMIT);
}
function updateCompareButtons(list, compared) {
    for (const button of list.querySelectorAll('.device-card__compare')) {
        const id = button.closest('.device-card')?.dataset.id ?? '';
        button.setAttribute('aria-disabled', String(!canCompare(compared, id)));
    }
}
function toggleDescription(button, card) {
    const description = requireElement('.device-card__description', HTMLParagraphElement, card);
    const expanded = button.getAttribute('aria-expanded') === 'true';
    button.setAttribute('aria-expanded', String(!expanded));
    button.textContent = expanded ? 'Показати опис' : 'Сховати опис';
    description.hidden = expanded;
}
function showText(element, text) {
    if (element !== null) {
        element.textContent = text;
    }
}
function runAction(action, { list, button, card, id }, context) {
    switch (action) {
        case 'favorite':
            toggleSelection(button, context.favorites, id);
            showText(context.favoritesCounter, formatFavoritesCount(context.favorites.size));
            break;
        case 'toggle-description':
            toggleDescription(button, card);
            break;
        case 'compare':
            showText(context.compareStatus, toggleCompare(button, context.compared, id));
            updateCompareButtons(list, context.compared);
            break;
        default: {
            const unreachable = action;
            throw new Error(`Невідома дія ${String(unreachable)}`);
        }
    }
}
export function handleCatalogClick(event, list, context) {
    if (!(event.target instanceof Element)) {
        return;
    }
    const button = event.target.closest('[data-action]');
    if (!(button instanceof HTMLButtonElement) || !list.contains(button)) {
        return;
    }
    const card = button.closest('.device-card');
    const action = button.dataset.action;
    if (!(card instanceof HTMLElement) || !isCardAction(action)) {
        return;
    }
    const id = card.dataset.id;
    if (!id) {
        return;
    }
    runAction(action, { list, button, card, id }, context);
}
//# sourceMappingURL=actions.js.map