import { SITE_URL } from './config.js';
import { buildDetailsUrl, formatCategory } from './format.js';
import { getPhotoUrl } from './images.js';
import type { Gadget } from './types/gadget.js';

export function createProductData(item: Gadget): Record<string, unknown> {
  const url = buildDetailsUrl(item.id, SITE_URL);
  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: item.title,
    model: item.model,
    category: formatCategory(item.category),
    description: item.description ?? undefined,
    image: getPhotoUrl(item, SITE_URL) ?? undefined,
    releaseDate: String(item.releaseYear),
    url,
    offers: {
      '@type': 'Offer',
      url,
      price: item.price,
      priceCurrency: 'UAH',
      availability: `https://schema.org/${item.inStock ? 'InStock' : 'OutOfStock'}`,
    },
  };
}

export function addProductData(item: Gadget): void {
  const script = document.createElement('script');
  script.type = 'application/ld+json';
  script.textContent = JSON.stringify(createProductData(item));
  document.head.append(script);
}
