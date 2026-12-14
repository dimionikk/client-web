import { requireElement } from './dom.js';
import { formatFavoritesCount } from './format.js';

export function toggleFavorite(button) {
  const pressed = button.getAttribute('aria-pressed') === 'true';
  button.setAttribute('aria-pressed', String(!pressed));
}

export function toggleDescription(button, card) {
  const description = requireElement('.device-card__description', card);
  const expanded = button.getAttribute('aria-expanded') === 'true';

  button.setAttribute('aria-expanded', String(!expanded));
  button.textContent = expanded ? 'Показати опис' : 'Сховати опис';
  description.hidden = expanded;
}

export function updateFavoritesCounter(list, counter) {
  const count = list.querySelectorAll('[data-action="favorite"][aria-pressed="true"]').length;
  counter.textContent = formatFavoritesCount(count);
}

export function handleCatalogClick(event, counter) {
  const button = event.target.closest('[data-action]');
  if (button === null || !event.currentTarget.contains(button)) {
    return;
  }

  const card = button.closest('.device-card');
  if (button.dataset.action === 'favorite') {
    toggleFavorite(button);
    updateFavoritesCounter(event.currentTarget, counter);
  } else if (button.dataset.action === 'toggle-description') {
    toggleDescription(button, card);
  }
}
