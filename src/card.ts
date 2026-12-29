import { requireElement } from './dom.js';
import {
  buildDetailsUrl,
  formatCategory,
  formatDate,
  formatPrice,
  formatStock,
  splitSpecs,
} from './format.js';
import { createHighlightedText } from './highlight.js';
import { CARD_SIZES, IMAGE_WIDTHS, buildSrcset, hasImageSet } from './images.js';
import { setTransitionName } from './motion.js';
import { canCompare } from './selection.js';
import type { Gadget } from './types/gadget.js';

export interface CardView {
  favorites: ReadonlySet<string>;
  compared: ReadonlySet<string>;
  query: string;
  photoPriority: 'high' | 'auto';
}

const IMAGE_WIDTH = 640;
const IMAGE_HEIGHT = 480;
const FIRST_ROW_SIZE = 3;
const MAX_STAGGER_INDEX = 8;

function fillImage(image: HTMLImageElement, item: Gadget, src: string): void {
  image.width = IMAGE_WIDTH;
  image.height = IMAGE_HEIGHT;
  image.alt = item.imageAlt ?? '';
  if (hasImageSet(item)) {
    image.sizes = CARD_SIZES;
    image.srcset = buildSrcset(item.id, IMAGE_WIDTHS);
  }
  image.src = src;
  setTransitionName(image, item.id);
}

function nameButtons(card: HTMLElement, titleId: string): void {
  for (const button of card.querySelectorAll('button')) {
    button.id = `${button.dataset.action}-${titleId}`;
    button.setAttribute('aria-labelledby', `${button.id} ${titleId}`);
  }
}

export function createCard(
  item: Gadget,
  template: HTMLTemplateElement,
  view: CardView,
  index: number,
): HTMLLIElement {
  const fragment = document.importNode(template.content, true);
  const listItem = requireElement('.device-list__item', HTMLLIElement, fragment);
  const card = requireElement('.device-card', HTMLElement, listItem);

  listItem.style.setProperty('--index', String(Math.min(index, MAX_STAGGER_INDEX)));
  card.dataset.id = item.id;

  card.querySelector('.device-card__favorite')
    ?.setAttribute('aria-pressed', String(view.favorites.has(item.id)));
  const compareButton = card.querySelector('.device-card__compare');
  compareButton?.setAttribute('aria-pressed', String(view.compared.has(item.id)));
  compareButton?.setAttribute('aria-disabled', String(!canCompare(view.compared, item.id)));

  const link = requireElement('.device-card__link', HTMLAnchorElement, card);
  link.replaceChildren(...createHighlightedText(item.title, view.query));
  link.href = buildDetailsUrl(item.id, document.baseURI);
  link.id = `title-${item.id}`;
  nameButtons(card, link.id);

  const image = requireElement('.device-card__image', HTMLImageElement, card);
  if (item.image === null) {
    image.remove();
  } else {
    const isInFirstRow = index < FIRST_ROW_SIZE;
    image.loading = isInFirstRow ? 'eager' : 'lazy';
    image.fetchPriority = isInFirstRow ? view.photoPriority : 'auto';
    fillImage(image, item, item.image);
  }

  const year = requireElement('.device-card__year', HTMLTimeElement, card);
  year.dateTime = String(item.releaseYear);
  year.textContent = String(item.releaseYear);

  const added = requireElement('.device-card__added', HTMLTimeElement, card);
  added.dateTime = item.addedAt;
  added.textContent = formatDate(item.addedAt);

  const specs = requireElement('.device-card__specs', HTMLDListElement, card);
  for (const spec of splitSpecs(item.specs)) {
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
