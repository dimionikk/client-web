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
    const rule = pluralRules.select(count);
    switch (rule) {
        case 'one':
        case 'few':
        case 'many':
            return forms[rule];
        default:
            return forms.other;
    }
}
export function formatFavoritesCount(count) {
    return `У вибраному ${count} ${pluralize(count, deviceForms)}`;
}
export function formatCompareCount(count, limit) {
    if (count === 0) {
        return '';
    }
    const text = `До порівняння вибрано ${count} з ${limit}`;
    return count < limit ? text : `${text}. Щоб вибрати інший пристрій, приберіть один із них.`;
}
export function formatCompareLimit(limit) {
    return `Можна порівняти не більше ${limit} пристроїв. Спершу приберіть один із вибраних.`;
}
export function formatCharCount(count) {
    return `${count} ${pluralize(count, charForms)}`;
}
export function formatPageStatus({ total, page, pages }) {
    const found = `Знайдено ${total} ${pluralize(total, deviceForms)}`;
    return pages > 1 ? `${found}, сторінка ${page} з ${pages}` : found;
}
export function formatCategory(category) {
    switch (category) {
        case 'phone':
            return 'Телефон';
        case 'laptop':
            return 'Ноутбук';
        case 'headphones':
            return 'Навушники';
        case 'tablet':
            return 'Планшет';
        default: {
            const unexpected = category;
            throw new Error(`Невідомий тип пристрою: ${unexpected}`);
        }
    }
}
function formatPriceRange({ priceMin, priceMax }) {
    const from = priceMin === null ? [] : [`від ${formatPrice(priceMin)}`];
    const to = priceMax === null ? [] : [`до ${formatPrice(priceMax)}`];
    return [...from, ...to].join(' ');
}
export function formatNoResults({ query, category, ...prices }) {
    const conditions = [];
    if (query.trim() !== '') {
        conditions.push(`за запитом «${query.trim()}»`);
    }
    if (category !== 'all') {
        conditions.push(`у категорії «${formatCategory(category)}»`);
    }
    const range = formatPriceRange(prices);
    if (range !== '') {
        conditions.push(`з ціною ${range}`);
    }
    const text = [...conditions, 'нічого не знайдено.'].join(' ');
    return text.charAt(0).toLocaleUpperCase('uk-UA') + text.slice(1);
}
export function splitSpecs(specs) {
    return specs.split('\n').filter((line) => line !== '');
}
export function formatRating(rating) {
    return `Оцінка ${rating} з 5`;
}
export function formatStock(inStock) {
    return inStock ? 'Є в наявності' : 'Немає в наявності';
}
export function formatPageTitle(name) {
    return `${name} – GadgetHub`;
}
export function formatPageDescription({ title, price, specs, description }) {
    return `${title}, ${formatPrice(price)}. ${description ?? splitSpecs(specs).join(', ')}`;
}
function buildItemUrl(page, id, baseUrl) {
    const url = new URL(page, baseUrl);
    url.searchParams.set('id', id);
    return url.href;
}
export function buildCatalogPageUrl(baseUrl) {
    return new URL('index.html', baseUrl).href;
}
export function buildDetailsUrl(id, baseUrl) {
    return buildItemUrl('details.html', id, baseUrl);
}
export function buildEditUrl(id, baseUrl) {
    return buildItemUrl('admin-edit.html', id, baseUrl);
}
//# sourceMappingURL=format.js.map