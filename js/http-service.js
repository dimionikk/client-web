import { buildCatalogParams } from './catalog-query.js';
import { normalize } from './collection.js';
import { HttpError, NetworkError, NotFoundError, ParseError, isAbortError } from './errors.js';
import { isGadget, isReview, parseList, parseOne, parsePageResponse } from './parse.js';
import { PER_PAGE } from './types/catalog-query.js';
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
export function createRequestInit(method, body, signal) {
    const headers = { Accept: 'application/json' };
    if (body === undefined) {
        return { method, headers, signal };
    }
    headers['Content-Type'] = 'application/json';
    return { method, headers, body: JSON.stringify(body), signal };
}
export async function requestText(fetchFn, url, init) {
    let response;
    let text;
    try {
        response = await fetchFn(url, init);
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
    function requestCollection(path, params, init) {
        return requestText(fetchFn, buildUrl(baseUrl, path, params), init);
    }
    async function requestGadget(id, init, params) {
        const url = buildUrl(baseUrl, `gadgets/${encodeURIComponent(id)}`, params);
        try {
            return await requestText(fetchFn, url, init);
        }
        catch (error) {
            if (error instanceof HttpError && error.status === 404) {
                throw new NotFoundError(id);
            }
            throw error;
        }
    }
    async function getList(path, params, isItem, signal) {
        const init = createRequestInit('GET', undefined, signal);
        return parseList(await requestCollection(path, params, init), isItem);
    }
    return {
        getGadgets(signal) {
            return getList('gadgets', {}, isGadget, signal);
        },
        async getGadget(id, signal) {
            const init = createRequestInit('GET', undefined, signal);
            return parseOne(await requestGadget(id, init), isGadget);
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
        async getPage(query, signal) {
            const init = createRequestInit('GET', undefined, signal);
            const json = await requestCollection('gadgets', buildCatalogParams(query, PER_PAGE), init);
            const page = parsePageResponse(json, isGadget);
            if (page === null) {
                throw new ParseError();
            }
            return page;
        },
        async createGadget(item, signal) {
            const init = createRequestInit('POST', item, signal);
            return parseOne(await requestCollection('gadgets', {}, init), isGadget);
        },
        async updateGadget(id, patch, signal) {
            const init = createRequestInit('PATCH', patch, signal);
            return parseOne(await requestGadget(id, init), isGadget);
        },
        async deleteGadget(id, signal) {
            const init = createRequestInit('DELETE', undefined, signal);
            await requestGadget(id, init, { _dependent: 'reviews' });
        },
        getReviews(gadgetId, signal) {
            return getList('reviews', { gadgetId }, isReview, signal);
        },
    };
}
//# sourceMappingURL=http-service.js.map