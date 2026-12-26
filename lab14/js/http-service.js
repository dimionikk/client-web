import { normalize } from './collection.js';
import { HttpError, NetworkError, NotFoundError, isAbortError } from './errors.js';
import { isGadget, isReview, parseList, parseOne } from './parse.js';
export function buildUrl(baseUrl, path, params = {}) {
    const url = new URL(path, baseUrl);
    for (const [name, value] of Object.entries(params)) {
        url.searchParams.set(name, value);
    }
    return url;
}
export function buildSearchParams(query) {
    const needle = normalize(query);
    if (needle === '') {
        return {};
    }
    const where = {
        or: [
            { title: { contains: needle } },
            { specs: { contains: needle } },
        ],
    };
    return { _where: JSON.stringify(where) };
}
export async function requestText(fetchFn, url, signal) {
    let response;
    let text;
    try {
        response = await fetchFn(url, {
            headers: { Accept: 'application/json' },
            signal,
        });
        text = await response.text();
    }
    catch (error) {
        if (isAbortError(error)) {
            throw error;
        }
        throw new NetworkError({ cause: error });
    }
    if (!response.ok) {
        throw new HttpError(response.status, url.pathname);
    }
    return text;
}
export function createHttpService(baseUrl, fetchFn = fetch) {
    async function getList(path, params, isItem, signal) {
        return parseList(await requestText(fetchFn, buildUrl(baseUrl, path, params), signal), isItem);
    }
    return {
        getGadgets(signal) {
            return getList('gadgets', {}, isGadget, signal);
        },
        async getGadget(id, signal) {
            const url = buildUrl(baseUrl, `gadgets/${encodeURIComponent(id)}`);
            try {
                return parseOne(await requestText(fetchFn, url, signal), isGadget);
            }
            catch (error) {
                if (error instanceof HttpError && error.status === 404) {
                    throw new NotFoundError(id);
                }
                throw error;
            }
        },
        getGadgetsByCategory(category, signal) {
            return getList('gadgets', { category }, isGadget, signal);
        },
        getGadgetsByPrice(category, { min, max }, signal) {
            const params = { category, 'price:gte': String(min), 'price:lte': String(max) };
            return getList('gadgets', params, isGadget, signal);
        },
        searchGadgets(query, signal) {
            return getList('gadgets', buildSearchParams(query), isGadget, signal);
        },
        getReviews(gadgetId, signal) {
            return getList('reviews', { gadgetId }, isReview, signal);
        },
    };
}
//# sourceMappingURL=http-service.js.map