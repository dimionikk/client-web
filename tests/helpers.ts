import { DEFAULT_QUERY } from '../src/types/catalog-query.js';
import type { CatalogQuery } from '../src/types/catalog-query.js';
import type { Gadget } from '../src/types/gadget.js';

export function createGadget(fields: Partial<Gadget> = {}): Gadget {
  return {
    id: 'g1',
    title: 'Sony WH-1000XM5',
    model: 'WH-1000XM5',
    category: 'headphones',
    price: 13000,
    releaseYear: 2022,
    addedAt: '2025-03-10',
    image: 'images/g1-640.webp',
    imageAlt: 'Чорні навушники',
    specs: 'Bluetooth 5.2\nВага 250 г',
    description: 'Навушники з шумозаглушенням.',
    manufacturerUrl: 'https://www.sony.ua/',
    inStock: true,
    variants: [],
    ...fields,
  };
}

export function createQuery(fields: Partial<CatalogQuery> = {}): CatalogQuery {
  return { ...DEFAULT_QUERY, ...fields };
}

export function getIds(items: readonly { id: string }[]): string[] {
  return items.map(({ id }) => id);
}

export function normalizeSpaces(text: string): string {
  return text.replace(/\s/g, ' ');
}
