import type { FilterState } from './types/filter-state.js';
import type { DeviceType } from './types/gadget.js';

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
  return `${date.getFullYear()}-${month}-${day}`;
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
  return `У вибраному ${count} ${pluralize(count, deviceForms)}`;
}

export function formatCompareCount(count: number, limit: number): string {
  return count === 0 ? '' : `До порівняння вибрано ${count} з ${limit}`;
}

export function formatCompareLimit(limit: number): string {
  return `Можна порівняти не більше ${limit} пристроїв. Спершу приберіть один із вибраних.`;
}

export function formatCharCount(count: number): string {
  return `${count} ${pluralize(count, charForms)}`;
}

export function formatFoundCount(count: number): string {
  return `Знайдено ${count} ${pluralize(count, deviceForms)}`;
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
      throw new Error(`Невідомий тип пристрою: ${unexpected}`);
    }
  }
}

export function formatNoResults(query: string, category: FilterState['category']): string {
  const conditions: string[] = [];
  if (query.trim() !== '') {
    conditions.push(`за запитом «${query.trim()}»`);
  }
  if (category !== 'all') {
    conditions.push(`у категорії «${formatCategory(category)}»`);
  }
  const text = [...conditions, 'нічого не знайдено.'].join(' ');
  return text.charAt(0).toLocaleUpperCase('uk-UA') + text.slice(1);
}

export function splitSpecs(specs: string): string[] {
  return specs.split('\n').filter((line) => line !== '');
}

export function formatRating(rating: number): string {
  return `Оцінка ${rating} з 5`;
}

export function formatStock(inStock: boolean): string {
  return inStock ? 'Є в наявності' : 'Немає в наявності';
}

export function formatPageTitle(name: string): string {
  return `${name} – GadgetHub`;
}

export function buildDetailsUrl(id: string, baseUrl: string): string {
  const url = new URL('details.html', baseUrl);
  url.searchParams.set('id', id);
  return url.href;
}