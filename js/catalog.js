import { createCard } from './card.js';
import { normalize } from './collection.js';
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
function createNotice(...content) {
    const item = document.createElement('li');
    item.className = 'device-list__empty';
    item.append(...content);
    return item;
}
export function createEmptyState({ query, category }) {
    if (normalize(query) === '' && category === 'all') {
        return createNotice(createMessage('У каталозі поки немає пристроїв.'));
    }
    return createNotice(createMessage(formatNoResults(query, category)), createResetButton());
}
export function renderLoadError(list) {
    list.replaceChildren(createNotice(createMessage('Сервіс тимчасово недоступний. Спробуйте оновити сторінку за хвилину.')));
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