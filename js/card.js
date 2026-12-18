import { requireElement } from './dom.js';
import { buildDetailsUrl, formatCategory, formatDate, formatPrice, formatStock, } from './format.js';
import { createHighlightedText } from './highlight.js';
export function createCard(item, template, view) {
    const fragment = template.content.cloneNode(true);
    const card = requireElement('.device-card', fragment);
    card.dataset.id = item.id;
    const favorite = requireElement('.device-card__favorite', card);
    favorite.setAttribute('aria-pressed', String(view.favorites.has(item.id)));
    const link = requireElement('.device-card__link', card);
    link.replaceChildren(...createHighlightedText(item.title, view.query));
    link.href = buildDetailsUrl(item.id, document.baseURI);
    const image = requireElement('.device-card__image', card);
    if (item.image === null) {
        image.remove();
    }
    else {
        image.src = item.image;
        image.alt = item.imageAlt;
    }
    const year = requireElement('.device-card__year', card);
    year.dateTime = String(item.releaseYear);
    year.textContent = item.releaseYear;
    const added = requireElement('.device-card__added', card);
    added.dateTime = item.addedAt;
    added.textContent = formatDate(item.addedAt);
    const specs = requireElement('.device-card__specs', card);
    for (const spec of item.specs) {
        const value = document.createElement('dd');
        value.textContent = spec;
        specs.append(value);
    }
    const description = requireElement('.device-card__description', card);
    description.id = `description-${item.id}`;
    description.textContent = item.description;
    requireElement('.device-card__toggle', card).setAttribute('aria-controls', description.id);
    requireElement('.device-card__category', card).textContent = formatCategory(item.category);
    const stock = requireElement('.device-card__stock', card);
    stock.dataset.inStock = item.inStock;
    stock.textContent = formatStock(item.inStock);
    const price = requireElement('.device-card__price data', card);
    price.value = item.price;
    price.textContent = formatPrice(item.price);
    return fragment.firstElementChild;
}
//# sourceMappingURL=card.js.map