import { filterByCategory, filterByPrice, filterByQuery, lookupItem } from './collection.js';
import { devices } from './data.js';
import { delay } from './delay.js';
import { NotFoundError, ServiceError } from './errors.js';
import { parseOptionalNumber } from './form-values.js';
import type { GadgetService } from './gadget-service.js';
import { isGadget, isReview, parseList, parseOne } from './parse.js';
import { reviews } from './reviews-data.js';
import type { Gadget } from './types/gadget.js';
import type { Review } from './types/review.js';

export interface MockOptions {
  minDelayMs: number;
  maxDelayMs: number;
  failureRate: number;
  random: () => number;
}

export const DEFAULT_MOCK_OPTIONS: MockOptions = {
  minDelayMs: 300,
  maxDelayMs: 1200,
  failureRate: 0,
  random: Math.random,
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
    minDelayMs: delayMs ?? DEFAULT_MOCK_OPTIONS.minDelayMs,
    maxDelayMs: delayMs ?? DEFAULT_MOCK_OPTIONS.maxDelayMs,
    failureRate: failureRate ?? DEFAULT_MOCK_OPTIONS.failureRate,
    random: DEFAULT_MOCK_OPTIONS.random,
  };
}

function pickDelay({ minDelayMs, maxDelayMs, random }: MockOptions): number {
  return minDelayMs + random() * (maxDelayMs - minDelayMs);
}

async function respond(
  body: unknown,
  options: MockOptions,
  signal?: AbortSignal,
): Promise<string> {
  await delay(pickDelay(options), signal);
  if (options.random() < options.failureRate) {
    throw new ServiceError('Сервіс тимчасово недоступний');
  }
  return JSON.stringify(body);
}

export function createMockService(options: MockOptions = DEFAULT_MOCK_OPTIONS): GadgetService {
  return {
    async getGadgets(signal): Promise<readonly Gadget[]> {
      return parseList(await respond(devices, options, signal), isGadget);
    },
    async getGadget(id, signal): Promise<Gadget> {
      const result = lookupItem(devices, id);
      if (result.status === 'not-found') {
        await respond(null, options, signal);
        throw new NotFoundError(id);
      }
      return parseOne(await respond(result.item, options, signal), isGadget);
    },
    async getGadgetsByCategory(category, signal): Promise<readonly Gadget[]> {
      const items = filterByCategory(devices, category);
      return parseList(await respond(items, options, signal), isGadget);
    },
    async getGadgetsByPrice(category, range, signal): Promise<readonly Gadget[]> {
      const items = filterByPrice(filterByCategory(devices, category), range);
      return parseList(await respond(items, options, signal), isGadget);
    },
    async searchGadgets(query, signal): Promise<readonly Gadget[]> {
      const items = filterByQuery(devices, query);
      return parseList(await respond(items, options, signal), isGadget);
    },
    async getReviews(gadgetId, signal): Promise<readonly Review[]> {
      const items = reviews.filter((review) => review.gadgetId === gadgetId);
      return parseList(await respond(items, options, signal), isReview);
    },
  };
}
