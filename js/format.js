const priceFormat = new Intl.NumberFormat('uk-UA', {
    style: 'currency',
    currency: 'UAH',
    currencyDisplay: 'narrowSymbol',
    trailingZeroDisplay: 'stripIfInteger',
});
const averagePriceFormat = new Intl.NumberFormat('uk-UA', {
    style: 'currency',
    currency: 'UAH',
    currencyDisplay: 'narrowSymbol',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
});
const dateFormat = new Intl.DateTimeFormat('uk-UA', { dateStyle: 'long', timeZone: 'UTC' });
const numberFormat = new Intl.NumberFormat('uk-UA', { useGrouping: 'min2' });
const pluralRules = new Intl.PluralRules('uk-UA');
const deviceForms = {
    one: 'пристрій',
    few: 'пристрої',
    many: 'пристроїв',
    other: 'пристрою',
};
const charForms = {
    one: 'символ',
    few: 'символи',
    many: 'символів',
    other: 'символу',
};
const categoryLabels = {
    phone: 'Телефон',
    laptop: 'Ноутбук',
    headphones: 'Навушники',
    tablet: 'Планшет',
};
export const categoryKeys = Object.keys(categoryLabels);
export function formatPrice(value) {
    return priceFormat.format(value);
}
export function formatAveragePrice(value) {
    return averagePriceFormat.format(value);
}
export function formatNumber(value) {
    return numberFormat.format(value);
}
export function formatDate(isoDate) {
    return dateFormat.format(new Date(isoDate));
}
export function toIsoDate(date) {
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${date.getFullYear()}-${month}-${day}`;
}
export function pluralize(count, forms) {
    return forms[pluralRules.select(count)];
}
export function formatFavoritesCount(count) {
    return `У вибраному ${count} ${pluralize(count, deviceForms)}`;
}
export function formatCharCount(count) {
    return `${count} ${pluralize(count, charForms)}`;
}
export function formatFoundCount(count) {
    return `Знайдено ${count} ${pluralize(count, deviceForms)}`;
}
export function formatCategory(category) {
    return categoryLabels[category] ?? category;
}
export function formatNoResults(query, category) {
    const conditions = [];
    if (query.trim() !== '') {
        conditions.push(`за запитом «${query.trim()}»`);
    }
    if (category !== 'all') {
        conditions.push(`у категорії «${formatCategory(category)}»`);
    }
    const text = [...conditions, 'нічого не знайдено.'].join(' ');
    return text[0].toLocaleUpperCase('uk-UA') + text.slice(1);
}
export function formatStock(inStock) {
    return inStock ? 'Є в наявності' : 'Немає в наявності';
}
export function formatPageTitle(name) {
    return `${name} – GadgetHub`;
}
export function buildDetailsUrl(id, baseUrl) {
    const url = new URL('details.html', baseUrl);
    url.searchParams.set('id', id);
    return url.href;
}
//# sourceMappingURL=format.js.map