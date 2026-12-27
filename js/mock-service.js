import { applyFilters, filterByCategory, filterByPrice, filterByQuery, lookupItem, } from './collection.js';
import { devices } from './data.js';
import { delay } from './delay.js';
import { NotFoundError, ServiceError } from './errors.js';
import { parseOptionalNumber } from './form-values.js';
import { paginate } from './paginate.js';
import { isGadget, isReview, parseList, parseOne } from './parse.js';
import { reviews } from './reviews-data.js';
import { PER_PAGE } from './types/catalog-query.js';
export const DEFAULT_MOCK_OPTIONS = {
    minDelayMs: 300,
    maxDelayMs: 1200,
    failureRate: 0,
    random: Math.random,
    createId: () => crypto.randomUUID(),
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
        ...DEFAULT_MOCK_OPTIONS,
        minDelayMs: delayMs ?? DEFAULT_MOCK_OPTIONS.minDelayMs,
        maxDelayMs: delayMs ?? DEFAULT_MOCK_OPTIONS.maxDelayMs,
        failureRate: failureRate ?? DEFAULT_MOCK_OPTIONS.failureRate,
    };
}
function pickDelay({ minDelayMs, maxDelayMs, random }) {
    return minDelayMs + random() * (maxDelayMs - minDelayMs);
}
async function respond(getBody, options, signal) {
    await delay(pickDelay(options), signal);
    if (options.random() < options.failureRate) {
        throw new ServiceError('Сервіс тимчасово недоступний');
    }
    return JSON.stringify(getBody());
}
function selectItems(items, query) {
    const range = { min: query.priceMin ?? -Infinity, max: query.priceMax ?? Infinity };
    return applyFilters(filterByPrice(filterByQuery(items, query.query), range), query);
}
export function createMockService(options = DEFAULT_MOCK_OPTIONS) {
    let items = devices;
    let itemReviews = reviews;
    function findItem(id) {
        const result = lookupItem(items, id);
        if (result.status === 'not-found') {
            throw new NotFoundError(id);
        }
        return result.item;
    }
    return {
        async getGadgets(signal) {
            return parseList(await respond(() => items, options, signal), isGadget);
        },
        async getGadget(id, signal) {
            return parseOne(await respond(() => findItem(id), options, signal), isGadget);
        },
        async getGadgetsByCategory(category, signal) {
            const json = await respond(() => filterByCategory(items, category), options, signal);
            return parseList(json, isGadget);
        },
        async getGadgetsByPrice(category, range, signal) {
            const json = await respond(() => filterByPrice(filterByCategory(items, category), range), options, signal);
            return parseList(json, isGadget);
        },
        async searchGadgets(query, signal) {
            return parseList(await respond(() => filterByQuery(items, query), options, signal), isGadget);
        },
        async getPage(query, signal) {
            const json = await respond(() => selectItems(items, query), options, signal);
            return paginate(parseList(json, isGadget), query.page, PER_PAGE);
        },
        async createGadget(item, signal) {
            const json = await respond(() => {
                const created = { ...item, id: options.createId() };
                items = [...items, created];
                return created;
            }, options, signal);
            return parseOne(json, isGadget);
        },
        async updateGadget(id, patch, signal) {
            const json = await respond(() => {
                const updated = { ...findItem(id), ...patch };
                items = items.map((item) => (item.id === id ? updated : item));
                return updated;
            }, options, signal);
            return parseOne(json, isGadget);
        },
        async deleteGadget(id, signal) {
            await respond(() => {
                const deleted = findItem(id);
                items = items.filter((item) => item !== deleted);
                itemReviews = itemReviews.filter((review) => review.gadgetId !== id);
                return deleted;
            }, options, signal);
        },
        async getReviews(gadgetId, signal) {
            const json = await respond(() => itemReviews.filter((review) => review.gadgetId === gadgetId), options, signal);
            return parseList(json, isReview);
        },
    };
}
//# sourceMappingURL=mock-service.js.map