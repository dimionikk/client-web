import { requireElement } from './dom.js';
import {
  buildDetailsUrl,
  formatCategory,
  formatDate,
  formatPrice,
  formatStock,
} from './format.js';
import { createHighlightedText } from './highlight.js';
import type { Gadget } from './types/gadget.js';

export interface CardView {
  favorites: ReadonlySet<number>;
  compared: ReadonlySet<number>;
  query: string;
}

export function createCard(
  item: Gadget,
  template: HTMLTemplateElement,
  view: CardView,
): HTMLLIElement {
  const fragment = document.importNode(template.content, true);
  const listItem = requireElement('.device-list__item', HTMLLIElement, fragment);
  const card = requireElement('.device-card', HTMLElement, listItem);

  card.dataset.id = String(item.id);

  const favorite = requireElement('.device-card__favorite', HTMLButtonElement, card);
  favorite.setAttribute('aria-pressed', String(view.favorites.has(item.id)));

  const compare = requireElement('.device-card__compare', HTMLButtonElement, card);
  compare.setAttribute('aria-pressed', String(view.compared.has(item.id)));

  const link = requireElement('.device-card__link', HTMLAnchorElement, card);
  link.replaceChildren(...createHighlightedText(item.title, view.query));
  link.href = buildDetailsUrl(item.id, document.baseURI);

  const image = requireElement('.device-card__image', HTMLImageElement, card);
  if (item.image === null) {
    image.remove();
  } else {
    image.src = item.image;
    image.alt = item.imageAlt ?? '';
  }

  const year = requireElement('.device-card__year', HTMLTimeElement, card);
  year.dateTime = String(item.releaseYear);
  year.textContent = String(item.releaseYear);

  const added = requireElement('.device-card__added', HTMLTimeElement, card);
  added.dateTime = item.addedAt;
  added.textContent = formatDate(item.addedAt);

  const specs = requireElement('.device-card__specs', HTMLDListElement, card);
  for (const spec of item.specs) {
    const value = document.createElement('dd');
    value.textContent = spec;
    specs.append(value);
  }

  const description = requireElement('.device-card__description', HTMLParagraphElement, card);
  description.id = `description-${item.id}`;
  description.textContent = item.description;
  requireElement('.device-card__toggle', HTMLButtonElement, card)
    .setAttribute('aria-controls', description.id);

  requireElement('.device-card__category', HTMLSpanElement, card)
    .textContent = formatCategory(item.category);

  const stock = requireElement('.device-card__stock', HTMLSpanElement, card);
  stock.dataset.inStock = String(item.inStock);
  stock.textContent = formatStock(item.inStock);

  const price = requireElement('.device-card__price data', HTMLDataElement, card);
  price.value = String(item.price);
  price.textContent = formatPrice(item.price);

  return listItem;
}
