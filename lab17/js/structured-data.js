import { SITE_URL } from './config.js';
import { buildDetailsUrl, formatCategory } from './format.js';
export function createProductData(item) {
    const url = buildDetailsUrl(item.id, SITE_URL);
    return {
        '@context': 'https://schema.org',
        '@type': 'Product',
        name: item.title,
        model: item.model,
        category: formatCategory(item.category),
        description: item.description ?? undefined,
        image: item.image === null ? undefined : new URL(item.image, SITE_URL).href,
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
export function addProductData(item) {
    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.textContent = JSON.stringify(createProductData(item));
    document.head.append(script);
}
//# sourceMappingURL=structured-data.js.map