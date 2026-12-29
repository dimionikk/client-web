import { handleCatalogClick } from './actions.js';
import type { CardActionContext } from './actions.js';
import { createCard } from './card.js';
import type { CardView } from './card.js';
import type { DetailsData } from './details-loader.js';
import { requireElement } from './dom.js';
import {
  formatCategory,
  formatDate,
  formatPrice,
  formatStock,
  splitSpecs,
} from './format.js';
import { hasImageSet } from './images.js';
import { setTransitionName } from './motion.js';
import { fillPhoto } from './photo.js';
import { renderReviews } from './reviews.js';
import type { Gadget, Variant } from './types/gadget.js';

export interface DetailsTarget {
  container: HTMLElement;
  detailsTemplate: HTMLTemplateElement;
  reviewTemplate: HTMLTemplateElement;
  cardTemplate: HTMLTemplateElement;
}

export const NOT_FOUND_TITLE = 'Позицію не знайдено';

export function readItemId(search: string): string | null {
  return new URLSearchParams(search).get('id');
}

export function findRelatedTitles(items: readonly Gadget[], device: Gadget): string[] {
  return items
    .filter((item) => item.category === device.category && item.id !== device.id)
    .map((item) => item.title);
}

function createVariantRow(variant: Variant): HTMLTableRowElement {
  const row = document.createElement('tr');

  const name = document.createElement('th');
  name.scope = 'row';
  name.textContent = variant.name;

  const keySpec = document.createElement('td');
  keySpec.textContent = variant.keySpec;

  const price = document.createElement('td');
  price.className = 'u-numeric';
  const value = document.createElement('data');
  value.value = String(variant.price);
  value.textContent = formatPrice(variant.price);
  price.append(value);

  row.append(name, keySpec, price);
  return row;
}

function renderSimilar(
  root: ParentNode,
  similar: readonly Gadget[],
  template: HTMLTemplateElement,
): void {
  const message = requireElement('.similar__message', HTMLParagraphElement, root);
  const list = requireElement('.similar__list', HTMLUListElement, root);

  if (similar.length === 0) {
    list.remove();
    return;
  }

  message.remove();
  const context: CardActionContext = {
    favorites: new Set(),
    compared: new Set(),
    favoritesCounter: null,
    compareStatus: null,
  };
  const cardView: CardView = { ...context, query: '', photoPriority: 'auto' };
  list.append(...similar.map((item, index) => createCard(item, template, cardView, index)));
  list.addEventListener('click', (event) => handleCatalogClick(event, list, context));
}

function renderPhoto(root: ParentNode, device: Gadget, src: string, shownFigure: Element | null): void {
  const image = requireElement('.details__image', HTMLImageElement, root);
  if (!hasImageSet(device)) {
    requireElement('.details__source-wide', HTMLSourceElement, root).remove();
    requireElement('.details__source-square', HTMLSourceElement, root).remove();
    image.src = src;
    setTransitionName(image, device.id);
  } else if (shownFigure === null) {
    fillPhoto(root, device.id);
  } else {
    requireElement('.product__figure', HTMLElement, root).replaceWith(shownFigure);
  }
  requireElement('.details__image', HTMLImageElement, root).alt = device.imageAlt ?? '';
}

export function renderDetails(
  { item: device, reviews, sameCategory, similar }: DetailsData,
  { container, detailsTemplate, reviewTemplate, cardTemplate }: DetailsTarget,
): void {
  const fragment = document.importNode(detailsTemplate.content, true);

  if (device.image === null) {
    requireElement('.product__figure', HTMLElement, fragment).remove();
  } else {
    renderPhoto(fragment, device, device.image, container.querySelector('.product__figure'));
  }

  requireElement('.details__category', HTMLSpanElement, fragment)
    .textContent = formatCategory(device.category);
  requireElement('.details__model', HTMLElement, fragment).textContent = device.model;

  const price = requireElement('.details__price', HTMLDataElement, fragment);
  price.value = String(device.price);
  price.textContent = formatPrice(device.price);

  const year = requireElement('.details__year', HTMLTimeElement, fragment);
  year.dateTime = String(device.releaseYear);
  year.textContent = String(device.releaseYear);

  const added = requireElement('.details__added', HTMLTimeElement, fragment);
  added.dateTime = device.addedAt;
  added.textContent = formatDate(device.addedAt);

  const specs = requireElement('.details__specs', HTMLUListElement, fragment);
  for (const spec of splitSpecs(device.specs)) {
    const item = document.createElement('li');
    item.textContent = spec;
    specs.append(item);
  }

  const stock = requireElement('.details__stock', HTMLSpanElement, fragment);
  stock.dataset.inStock = String(device.inStock);
  stock.textContent = formatStock(device.inStock);

  requireElement('.details__description', HTMLParagraphElement, fragment)
    .textContent = device.description;

  requireElement('.details__caption', HTMLTableCaptionElement, fragment)
    .textContent = `Порівняння модифікацій ${device.title}`;
  requireElement('.details__variants', HTMLTableSectionElement, fragment)
    .append(...device.variants.map(createVariantRow));

  requireElement('.details__review-name', HTMLSpanElement, fragment).textContent = device.title;

  const compareList = requireElement('.details__compare-list', HTMLDataListElement, fragment);
  for (const title of findRelatedTitles(sameCategory, device)) {
    const option = document.createElement('option');
    option.value = title;
    compareList.append(option);
  }

  renderReviews(fragment, reviews, reviewTemplate);
  renderSimilar(fragment, similar, cardTemplate);

  container.replaceChildren(fragment);
}

export function renderNotFound(container: HTMLElement, template: HTMLTemplateElement): void {
  container.replaceChildren(document.importNode(template.content, true));
}
