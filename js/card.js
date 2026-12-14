import { requireElement } from './dom.js';

export function createCard(item, template) {
  const fragment = template.content.cloneNode(true);
  const card = requireElement('.device-card', fragment);

  card.dataset.id = item.id;

  requireElement('.device-card__link', card).textContent = item.title;

  const image = requireElement('.device-card__image', card);
  image.src = item.image;
  image.alt = item.imageAlt;

  const year = requireElement('.device-card__year', card);
  year.dateTime = String(item.releaseYear);
  year.textContent = item.releaseYear;

  const added = requireElement('.device-card__added', card);
  added.dateTime = item.addedAt;
  added.textContent = item.addedAt;

  const specs = requireElement('.device-card__specs', card);
  for (const spec of item.specs) {
    const value = document.createElement('dd');
    value.textContent = spec;
    specs.append(value);
  }

  requireElement('.device-card__description', card).textContent = item.description;
  requireElement('.device-card__category', card).textContent = item.category;

  const stock = requireElement('.device-card__stock', card);
  stock.dataset.inStock = item.inStock;
  stock.textContent = item.inStock ? 'Є в наявності' : 'Немає в наявності';

  const price = requireElement('.device-card__price data', card);
  price.value = item.price;
  price.textContent = item.price;

  return fragment.firstElementChild;
}
