import { handleCatalogClick } from './actions.js';
import type { CardActionContext } from './actions.js';
import { createCard } from './card.js';
import type { DetailsData } from './details-loader.js';
import { requireElement } from './dom.js';
import {
  formatCategory,
  formatDate,
  formatPageTitle,
  formatPrice,
  formatStock,
  splitSpecs,
} from './format.js';
import { renderReviews } from './reviews.js';
import type { Gadget, Variant } from './types/gadget.js';

export interface DetailsPageElements {
  container: HTMLElement;
  status: HTMLElement;
  breadcrumb: HTMLElement;
  detailsTemplate: HTMLTemplateElement;
  reviewTemplate: HTMLTemplateElement;
  cardTemplate: HTMLTemplateElement;
  notFoundTemplate: HTMLTemplateElement;
  failureTemplate: HTMLTemplateElement;
}

export const NOT_FOUND_TITLE = 'Позицію не знайдено';

const LOAD_FAILURE_TITLE = 'Не вдалося завантажити пристрій';
const LOADING_TEXT = 'Завантаження…';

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
  list.append(...similar.map((item) => createCard(item, template, { ...context, query: '' })));
  list.addEventListener('click', (event) => handleCatalogClick(event, list, context));
}

function renderDetails(
  { item: device, reviews, sameCategory, similar }: DetailsData,
  { container, detailsTemplate, reviewTemplate, cardTemplate }: DetailsPageElements,
): void {
  const fragment = document.importNode(detailsTemplate.content, true);

  requireElement('.details__title', HTMLHeadingElement, fragment).textContent = device.title;

  if (device.image === null) {
    requireElement('.product__figure', HTMLElement, fragment).remove();
  } else {
    const image = requireElement('.details__image', HTMLImageElement, fragment);
    image.src = device.image;
    image.alt = device.imageAlt ?? '';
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
  const fragment = document.importNode(template.content, true);
  requireElement('.not-found__title', HTMLHeadingElement, fragment).textContent = NOT_FOUND_TITLE;
  container.replaceChildren(fragment);
}

export function updatePageMeta(title: string, breadcrumb: HTMLElement): void {
  document.title = formatPageTitle(title);
  breadcrumb.textContent = title;
}

function finishLoading({ container, status }: DetailsPageElements): void {
  container.removeAttribute('aria-busy');
  status.textContent = '';
}

export function renderLoading({ container, status }: DetailsPageElements): void {
  container.setAttribute('aria-busy', 'true');
  status.textContent = LOADING_TEXT;
}

export function renderDetailsPage(data: DetailsData, page: DetailsPageElements): void {
  renderDetails(data, page);
  updatePageMeta(data.item.title, page.breadcrumb);
  finishLoading(page);
}

export function renderNotFoundPage(page: DetailsPageElements): void {
  renderNotFound(page.container, page.notFoundTemplate);
  updatePageMeta(NOT_FOUND_TITLE, page.breadcrumb);
  finishLoading(page);
}

export function renderLoadFailure(page: DetailsPageElements, text: string): void {
  const fragment = document.importNode(page.failureTemplate.content, true);
  requireElement('.load-failure__title', HTMLHeadingElement, fragment).textContent = LOAD_FAILURE_TITLE;
  requireElement('.load-failure__text', HTMLParagraphElement, fragment).textContent = text;
  page.container.replaceChildren(fragment);
  updatePageMeta(LOAD_FAILURE_TITLE, page.breadcrumb);
  finishLoading(page);
}
