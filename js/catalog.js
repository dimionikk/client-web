import { createCard } from './card.js';
import { formatNoResults } from './format.js';
const FILTER_FORM_ID = 'filter-form';
function createMessage(text) {
    const message = document.createElement('p');
    message.className = 'device-list__message';
    message.textContent = text;
    return message;
}
function createResetButton() {
    const button = document.createElement('button');
    button.type = 'reset';
    button.className = 'button button--secondary';
    button.setAttribute('form', FILTER_FORM_ID);
    button.textContent = 'Скинути фільтри';
    return button;
}
export function createEmptyState(view) {
    const item = document.createElement('li');
    item.className = 'device-list__empty';
    if (view.total === 0) {
        item.append(createMessage('У каталозі поки немає пристроїв.'));
    }
    else {
        item.append(createMessage(formatNoResults(view.query, view.category)), createResetButton());
    }
    return item;
}
export function renderCatalog(list, items, template, view) {
    if (items.length === 0) {
        list.replaceChildren(createEmptyState(view));
        return 0;
    }
    const cards = items.map((item) => createCard(item, template, view));
    list.replaceChildren(...cards);
    return cards.length;
}
//# sourceMappingURL=catalog.js.map