import { filterByCategory, filterByPrice, filterByQuery, lookupItem } from './collection.js';
import { devices } from './data.js';
import { delay } from './delay.js';
import { NotFoundError, ServiceError } from './errors.js';
import { parseOptionalNumber } from './form-values.js';
import { isGadget, isReview, parseList, parseOne } from './parse.js';
import { reviews } from './reviews-data.js';
export const DEFAULT_MOCK_OPTIONS = {
    minDelayMs: 300,
    maxDelayMs: 1200,
    failureRate: 0,
    random: Math.random,
};
const MAX_DELAY_MS = 60_000;
function readNumber(params, name, max) {
    const value = parseOptionalNumber(params.get(name) ?? '');
    return value !== null && value >= 0 && value <= max ? value : null;
}
export function readMockOptions(search) {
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
function pickDelay({ minDelayMs, maxDelayMs, random }) {
    return minDelayMs + random() * (maxDelayMs - minDelayMs);
}
async function respond(body, options, signal) {
    await delay(pickDelay(options), signal);
    if (options.random() < options.failureRate) {
        throw new ServiceError('Сервіс тимчасово недоступний');
    }
    return JSON.stringify(body);
}
export function createMockService(options = DEFAULT_MOCK_OPTIONS) {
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
        async getGadgetsByPrice(category, range, signal) {
            const items = filterByPrice(filterByCategory(devices, category), range);
            return parseList(await respond(items, options, signal), isGadget);
        },
        async searchGadgets(query, signal) {
            const items = filterByQuery(devices, query);
            return parseList(await respond(items, options, signal), isGadget);
        },
        async getReviews(gadgetId, signal) {
            const items = reviews.filter((review) => review.gadgetId === gadgetId);
            return parseList(await respond(items, options, signal), isReview);
        },
    };
}
//# sourceMappingURL=mock-service.js.map