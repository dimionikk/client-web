import { splitSpecs } from './format.js';
const SIMILAR_PRICE_RANGE = 0.2;
const collator = new Intl.Collator('uk-UA');
export function normalize(text) {
    return text.trim().replace(/\s+/g, ' ').toLocaleLowerCase('uk-UA');
}
export function matchesQuery(item, query) {
    const needle = normalize(query);
    if (needle === '') {
        return true;
    }
    return [item.title, ...splitSpecs(item.specs)].some((text) => normalize(text).includes(needle));
}
export function filterByQuery(items, query) {
    return items.filter((item) => matchesQuery(item, query));
}
export function filterByCategory(items, category) {
    return items.filter((item) => category === 'all' || item.category === category);
}
export function compareByTitle(a, b) {
    return collator.compare(a.title, b.title);
}
export function compareByPriceAsc(a, b) {
    return a.price - b.price;
}
export function compareByYearDesc(a, b) {
    return b.releaseYear - a.releaseYear;
}
export function compareByDateDesc(a, b) {
    return b.addedAt.localeCompare(a.addedAt);
}
const COMPARATORS = {
    'title-asc': compareByTitle,
    'price-asc': compareByPriceAsc,
    'price-desc': (a, b) => compareByPriceAsc(b, a),
    'year-desc': compareByYearDesc,
    'date-desc': compareByDateDesc,
};
export function getComparator(sortKey) {
    return COMPARATORS[sortKey];
}
export function applyFilters(items, { category, sort }) {
    return filterByCategory(items, category).toSorted(getComparator(sort));
}
export function calculateStats(items) {
    const initial = { count: 0, total: 0, min: Infinity, max: -Infinity, inStock: 0 };
    const acc = items.reduce((result, item) => ({
        count: result.count + 1,
        total: result.total + item.price,
        min: Math.min(result.min, item.price),
        max: Math.max(result.max, item.price),
        inStock: result.inStock + (item.inStock ? 1 : 0),
    }), initial);
    return {
        count: acc.count,
        average: acc.count === 0 ? null : acc.total / acc.count,
        min: acc.count === 0 ? null : acc.min,
        max: acc.count === 0 ? null : acc.max,
        inStock: acc.inStock,
    };
}
function createEmptyCounts() {
    return { phone: 0, laptop: 0, headphones: 0, tablet: 0 };
}
export function countByCategory(items) {
    return items.reduce((counts, item) => ({
        ...counts,
        [item.category]: counts[item.category] + 1,
    }), createEmptyCounts());
}
export function findById(items, id) {
    return items.find((item) => item.id === id);
}
export function lookupItem(items, id) {
    const item = id === null ? undefined : findById(items, id);
    return item === undefined
        ? { status: 'not-found', id }
        : { status: 'found', item };
}
export function getSimilarPriceRange(price) {
    const difference = price * SIMILAR_PRICE_RANGE;
    return { min: price - difference, max: price + difference };
}
export function filterByPrice(items, { min, max }) {
    return items.filter((item) => item.price >= min && item.price <= max);
}
export function findSimilar(items, target, limit) {
    const getDifference = (item) => Math.abs(item.price - target.price);
    return items
        .filter((item) => item.id !== target.id)
        .filter((item) => getDifference(item) <= target.price * SIMILAR_PRICE_RANGE)
        .toSorted((a, b) => getDifference(a) - getDifference(b))
        .slice(0, limit);
}
export function getSuggestions(items, query, limit) {
    if (normalize(query) === '') {
        return [];
    }
    return filterByQuery(items, query)
        .slice(0, limit)
        .map(({ id, title, price }) => ({ id, title, price }));
}
//# sourceMappingURL=collection.js.map