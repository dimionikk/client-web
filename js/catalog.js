import { createCard } from './card.js';

export function createEmptyState() {
  const item = document.createElement('li');
  item.className = 'device-list__empty';
  item.textContent = 'У каталозі поки немає пристроїв.';
  return item;
}

export function renderCatalog(list, items, template, view) {
  if (items.length === 0) {
    list.replaceChildren(createEmptyState());
    return 0;
  }

  const cards = items.map((item) => createCard(item, template, view));
  list.replaceChildren(...cards);
  return cards.length;
}