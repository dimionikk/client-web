import { filterByCategory, filterByQuery, lookupItem } from './collection.js';
import { devices } from './data.js';
import { delay } from './delay.js';
import { NotFoundError, ServiceError } from './errors.js';
import type { GadgetService } from './gadget-service.js';
import { isGadget, isReview, parseList, parseOne } from './parse.js';
import { reviews } from './reviews-data.js';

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
    async getGadgets(signal) {
      return parseList(await respond(devices, options, signal), isGadget);
    },
    async getGadget(id, signal) {
      const result = lookupItem(devices, id);
      if (result.status === 'not-found') {
        await respond(null, options, signal);
        throw new NotFoundError(id);
      }
      return parseOne(await respond(result.item, options, signal), isGadget);
    },
    async getGadgetsByCategory(category, signal) {
      const items = filterByCategory(devices, category);
      return parseList(await respond(items, options, signal), isGadget);
    },
    async searchGadgets(query, signal) {
      const items = filterByQuery(devices, query);
      return parseList(await respond(items, options, signal), isGadget);
    },
    async getReviews(gadgetId, signal) {
      const items = reviews.filter((review) => String(review.gadgetId) === gadgetId);
      return parseList(await respond(items, options, signal), isReview);
    },
  };
}
