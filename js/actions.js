import { requireElement } from './dom.js';
import { formatFavoritesCount } from './format.js';
export function toggleFavorite(button, favorites, id) {
    if (favorites.has(id)) {
        favorites.delete(id);
    }
    else {
        favorites.add(id);
    }
    button.setAttribute('aria-pressed', String(favorites.has(id)));
}
export function toggleDescription(button, card) {
    const description = requireElement('.device-card__description', HTMLParagraphElement, card);
    const expanded = button.getAttribute('aria-expanded') === 'true';
    button.setAttribute('aria-expanded', String(!expanded));
    button.textContent = expanded ? 'Показати опис' : 'Сховати опис';
    description.hidden = expanded;
}
export function updateFavoritesCounter(counter, favorites) {
    counter.textContent = formatFavoritesCount(favorites.size);
}
export function handleCatalogClick(event, favorites, counter) {
    const button = event.target.closest('[data-action]');
    if (button === null || !event.currentTarget.contains(button)) {
        return;
    }
    const card = button.closest('.device-card');
    if (button.dataset.action === 'favorite') {
        toggleFavorite(button, favorites, Number(card.dataset.id));
        updateFavoritesCounter(counter, favorites);
    }
    else if (button.dataset.action === 'toggle-description') {
        toggleDescription(button, card);
    }
}
//# sourceMappingURL=actions.js.map