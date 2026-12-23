import { requireElement } from './dom.js';
import { formatCategory, formatDate, formatPageTitle, formatPrice, formatStock, } from './format.js';
export const NOT_FOUND_TITLE = 'Позицію не знайдено';
export function parseDeviceId(search) {
    const value = new URLSearchParams(search).get('id');
    if (value === null || !/^[1-9]\d*$/.test(value)) {
        return null;
    }
    return Number(value);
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
    value.value = variant.price;
    value.textContent = formatPrice(variant.price);
    price.append(value);
    row.append(name, keySpec, price);
    return row;
}
export function renderDetails(container, device, template, relatedTitles) {
    const fragment = template.content.cloneNode(true);
    requireElement('.details__title', HTMLHeadingElement, fragment).textContent = device.title;
    const image = requireElement('.details__image', HTMLImageElement, fragment);
    image.src = device.image;
    image.alt = device.imageAlt;
    requireElement('.details__category', HTMLSpanElement, fragment).textContent = formatCategory(device.category);
    requireElement('.details__model', HTMLElement, fragment).textContent = device.model;
    const price = requireElement('.details__price', HTMLDataElement, fragment);
    price.value = device.price;
    price.textContent = formatPrice(device.price);
    const year = requireElement('.details__year', HTMLTimeElement, fragment);
    year.dateTime = String(device.releaseYear);
    year.textContent = device.releaseYear;
    const added = requireElement('.details__added', HTMLTimeElement, fragment);
    added.dateTime = device.addedAt;
    added.textContent = formatDate(device.addedAt);
    const specs = requireElement('.details__specs', HTMLUListElement, fragment);
    for (const spec of device.specs) {
        const item = document.createElement('li');
        item.textContent = spec;
        specs.append(item);
    }
    const stock = requireElement('.details__stock', HTMLSpanElement, fragment);
    stock.dataset.inStock = device.inStock;
    stock.textContent = formatStock(device.inStock);
    requireElement('.details__description', HTMLParagraphElement, fragment).textContent = device.description;
    requireElement('.details__caption', HTMLTableCaptionElement, fragment).textContent = `Порівняння модифікацій ${device.title}`;
    requireElement('.details__variants', HTMLTableSectionElement, fragment).append(...device.variants.map(createVariantRow));
    requireElement('.details__review-name', HTMLSpanElement, fragment).textContent = device.title;
    const compareList = requireElement('.details__compare-list', HTMLDataListElement, fragment);
    for (const title of relatedTitles) {
        const option = document.createElement('option');
        option.value = title;
        compareList.append(option);
    }
    container.replaceChildren(fragment);
}
export function renderNotFound(container, template) {
    const fragment = template.content.cloneNode(true);
    requireElement('.not-found__title', HTMLHeadingElement, fragment).textContent = NOT_FOUND_TITLE;
    container.replaceChildren(fragment);
}
export function updatePageMeta(title, breadcrumb) {
    document.title = formatPageTitle(title);
    breadcrumb.textContent = title;
}
//# sourceMappingURL=details.js.map