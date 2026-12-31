import type { CatalogQuery, Page } from './types/catalog-query.js';
import type { DeviceType, Gadget } from './types/gadget.js';

export interface PluralForms {
  one: string;
  few: string;
  many: string;
  other: string;
}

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

const deviceForms: PluralForms = {
  one: 'пристрій',
  few: 'пристрої',
  many: 'пристроїв',
  other: 'пристрою',
};

const charForms: PluralForms = {
  one: 'символ',
  few: 'символи',
  many: 'символів',
  other: 'символу',
};

export function formatPrice(value: number): string {
  return priceFormat.format(value);
}

export function formatAveragePrice(value: number): string {
  return averagePriceFormat.format(value);
}

export function formatNumber(value: number): string {
  return numberFormat.format(value);
}

export function formatDate(isoDate: string): string {
  return dateFormat.format(new Date(isoDate));
}

export function toIsoDate(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${String(date.getFullYear())}-${month}-${day}`;
}

export function pluralize(count: number, forms: PluralForms): string {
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

export function formatFavoritesCount(count: number): string {
  return `У вибраному ${String(count)} ${pluralize(count, deviceForms)}`;
}

export function formatCompareCount(count: number, limit: number): string {
  if (count === 0) {
    return '';
  }
  const text = `До порівняння вибрано ${String(count)} з ${String(limit)}`;
  return count < limit ? text : `${text}, це максимум`;
}

export function formatCompareLimit(limit: number): string {
  return `Не більше ${String(limit)} пристроїв. Спершу приберіть один із вибраних.`;
}

export function formatCharCount(count: number): string {
  return `${String(count)} ${pluralize(count, charForms)}`;
}

export function formatPageStatus({ total, page, pages }: Omit<Page<unknown>, 'data'>): string {
  const found = `Знайдено ${String(total)} ${pluralize(total, deviceForms)}`;
  return pages > 1 ? `${found}, сторінка ${String(page)} з ${String(pages)}` : found;
}

export function formatCategory(category: DeviceType): string {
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
      const unexpected: never = category;
      throw new Error(`Невідомий тип пристрою: ${String(unexpected)}`);
    }
  }
}

function formatPriceRange({
  priceMin,
  priceMax,
}: Pick<CatalogQuery, 'priceMin' | 'priceMax'>): string {
  const from = priceMin === null ? [] : [`від ${formatPrice(priceMin)}`];
  const to = priceMax === null ? [] : [`до ${formatPrice(priceMax)}`];
  return [...from, ...to].join(' ');
}

export function formatNoResults({ query, category, ...prices }: CatalogQuery): string {
  const conditions: string[] = [];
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

export function splitSpecs(specs: string): string[] {
  return specs.split('\n').filter((line) => line !== '');
}

export function formatRating(rating: number): string {
  return `Оцінка ${String(rating)} з 5`;
}

export function formatStock(inStock: boolean): string {
  return inStock ? 'Є в наявності' : 'Немає в наявності';
}

export function formatPageTitle(name: string): string {
  return `${name} – GadgetHub`;
}

export function formatPageDescription({
  title,
  price,
  specs,
  description,
}: Pick<Gadget, 'title' | 'price' | 'specs' | 'description'>): string {
  return `${title}, ${formatPrice(price)}. ${description ?? splitSpecs(specs).join(', ')}`;
}

function buildItemUrl(page: string, id: string, baseUrl: string): string {
  const url = new URL(page, baseUrl);
  url.searchParams.set('id', id);
  return url.href;
}

export function buildCatalogPageUrl(baseUrl: string): string {
  return new URL('index.html', baseUrl).href;
}

export function buildDetailsUrl(id: string, baseUrl: string): string {
  return buildItemUrl('details.html', id, baseUrl);
}

export function buildEditUrl(id: string, baseUrl: string): string {
  return buildItemUrl('admin-edit.html', id, baseUrl);
}
