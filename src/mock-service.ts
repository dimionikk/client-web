import {
  applyFilters,
  filterByCategory,
  filterByPrice,
  filterByQuery,
  lookupItem,
} from './collection.js';
import { devices } from './data.js';
import { delay } from './delay.js';
import { NotFoundError, ServiceError } from './errors.js';
import { parseOptionalNumber } from './form-values.js';
import type { GadgetService } from './gadget-service.js';
import { paginate } from './paginate.js';
import { isGadget, isReview, parseList, parseOne } from './parse.js';
import { reviews } from './reviews-data.js';
import { PER_PAGE } from './types/catalog-query.js';
import type { CatalogQuery, Page } from './types/catalog-query.js';
import type { Gadget } from './types/gadget.js';
import type { Review } from './types/review.js';

export interface MockOptions {
  minDelayMs: number;
  maxDelayMs: number;
  failureRate: number;
  random: () => number;
  createId: () => string;
}

export const DEFAULT_MOCK_OPTIONS: MockOptions = {
  minDelayMs: 300,
  maxDelayMs: 1200,
  failureRate: 0,
  random: Math.random,
  createId: () => crypto.randomUUID(),
};

const MAX_DELAY_MS = 60_000;

function readNumber(params: URLSearchParams, name: string, max: number): number | null {
  const value = parseOptionalNumber(params.get(name) ?? '');
  return value !== null && value >= 0 && value <= max ? value : null;
}

export function readMockOptions(search: string): MockOptions {
  const params = new URLSearchParams(search);
  const delayMs = readNumber(params, 'delay', MAX_DELAY_MS);
  const failureRate = readNumber(params, 'failureRate', 1);
  return {
    ...DEFAULT_MOCK_OPTIONS,
    minDelayMs: delayMs ?? DEFAULT_MOCK_OPTIONS.minDelayMs,
    maxDelayMs: delayMs ?? DEFAULT_MOCK_OPTIONS.maxDelayMs,
    failureRate: failureRate ?? DEFAULT_MOCK_OPTIONS.failureRate,
  };
}

function pickDelay({ minDelayMs, maxDelayMs, random }: MockOptions): number {
  return minDelayMs + random() * (maxDelayMs - minDelayMs);
}

async function respond(
  getBody: () => unknown,
  options: MockOptions,
  signal?: AbortSignal,
): Promise<string> {
  await delay(pickDelay(options), signal);
  if (options.random() < options.failureRate) {
    throw new ServiceError('Сервіс тимчасово недоступний');
  }
  return JSON.stringify(getBody());
}

function selectItems(items: readonly Gadget[], query: CatalogQuery): Gadget[] {
  const range = { min: query.priceMin ?? -Infinity, max: query.priceMax ?? Infinity };
  return applyFilters(filterByPrice(filterByQuery(items, query.query), range), query);
}

export function createMockService(options: MockOptions = DEFAULT_MOCK_OPTIONS): GadgetService {
  let items: readonly Gadget[] = devices;
  let itemReviews: readonly Review[] = reviews;

  function findItem(id: string): Gadget {
    const result = lookupItem(items, id);
    if (result.status === 'not-found') {
      throw new NotFoundError(id);
    }
    return result.item;
  }

  return {
    async getGadgets(signal): Promise<readonly Gadget[]> {
      return parseList(await respond(() => items, options, signal), isGadget);
    },
    async getGadget(id, signal): Promise<Gadget> {
      return parseOne(await respond(() => findItem(id), options, signal), isGadget);
    },
    async getGadgetsByCategory(category, signal): Promise<readonly Gadget[]> {
      const json = await respond(() => filterByCategory(items, category), options, signal);
      return parseList(json, isGadget);
    },
    async getGadgetsByPrice(category, range, signal): Promise<readonly Gadget[]> {
      const json = await respond(
        () => filterByPrice(filterByCategory(items, category), range),
        options,
        signal,
      );
      return parseList(json, isGadget);
    },
    async searchGadgets(query, signal): Promise<readonly Gadget[]> {
      return parseList(await respond(() => filterByQuery(items, query), options, signal), isGadget);
    },
    async getPage(query, signal): Promise<Page<Gadget>> {
      const json = await respond(() => selectItems(items, query), options, signal);
      return paginate(parseList(json, isGadget), query.page, PER_PAGE);
    },
    async createGadget(item, signal): Promise<Gadget> {
      const json = await respond(() => {
        const created: Gadget = { ...item, id: options.createId() };
        items = [...items, created];
        return created;
      }, options, signal);
      return parseOne(json, isGadget);
    },
    async updateGadget(id, patch, signal): Promise<Gadget> {
      const json = await respond(() => {
        const updated: Gadget = { ...findItem(id), ...patch };
        items = items.map((item) => (item.id === id ? updated : item));
        return updated;
      }, options, signal);
      return parseOne(json, isGadget);
    },
    async deleteGadget(id, signal): Promise<void> {
      await respond(() => {
        const deleted = findItem(id);
        items = items.filter((item) => item !== deleted);
        itemReviews = itemReviews.filter((review) => review.gadgetId !== id);
        return deleted;
      }, options, signal);
    },
    async getReviews(gadgetId, signal): Promise<readonly Review[]> {
      const json = await respond(
        () => itemReviews.filter((review) => review.gadgetId === gadgetId),
        options,
        signal,
      );
      return parseList(json, isReview);
    },
  };
}
