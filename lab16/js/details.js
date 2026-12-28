import { handleCatalogClick } from './actions.js';
import { createCard } from './card.js';
import { requireElement } from './dom.js';
import { formatCategory, formatDate, formatPageTitle, formatPrice, formatStock, splitSpecs, } from './format.js';
import { IMAGE_WIDTHS, buildSquareSrcset, buildSrcset, hasImageSet } from './images.js';
import { renderReviews } from './reviews.js';
export const NOT_FOUND_TITLE = 'Позицію не знайдено';
export function readItemId(search) {
    return new URLSearchParams(search).get('id');
}
export function findRelatedTitles(items, device) {
    return items
        .filter((item) => item.category === device.category && item.id !== device.id)
        .map((item) => item.title);
}
function createVariantRow(variant) {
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
function renderSimilar(root, similar, template) {
    const message = requireElement('.similar__message', HTMLParagraphElement, root);
    const list = requireElement('.similar__list', HTMLUListElement, root);
    if (similar.length === 0) {
        list.remove();
        return;
    }
    message.remove();
    const context = {
        favorites: new Set(),
        compared: new Set(),
        favoritesCounter: null,
        compareStatus: null,
    };
    list.append(...similar.map((item) => createCard(item, template, { ...context, query: '' })));
    list.addEventListener('click', (event) => handleCatalogClick(event, list, context));
}
function fillPicture(root, device, src) {
    const wide = requireElement('.details__source-wide', HTMLSourceElement, root);
    const square = requireElement('.details__source-square', HTMLSourceElement, root);
    if (hasImageSet(device)) {
        wide.srcset = buildSrcset(device.id, IMAGE_WIDTHS);
        square.srcset = buildSquareSrcset(device.id);
    }
    else {
        wide.remove();
        square.remove();
    }
    const image = requireElement('.details__image', HTMLImageElement, root);
    image.alt = device.imageAlt ?? '';
    image.src = src;
}
export function renderDetails({ item: device, reviews, sameCategory, similar }, { container, detailsTemplate, reviewTemplate, cardTemplate }) {
    const fragment = document.importNode(detailsTemplate.content, true);
    requireElement('.details__title', HTMLHeadingElement, fragment).textContent = device.title;
    if (device.image === null) {
        requireElement('.product__figure', HTMLElement, fragment).remove();
    }
    else {
        fillPicture(fragment, device, device.image);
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
export function renderNotFound(container, template) {
    const fragment = document.importNode(template.content, true);
    requireElement('.not-found__title', HTMLHeadingElement, fragment).textContent = NOT_FOUND_TITLE;
    container.replaceChildren(fragment);
}
export function updatePageMeta(title, breadcrumb) {
    document.title = formatPageTitle(title);
    breadcrumb.textContent = title;
}
//# sourceMappingURL=details.js.map