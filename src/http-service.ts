import { buildCatalogParams } from './catalog-query.js';
import { normalize } from './collection.js';
import { HttpError, NetworkError, NotFoundError, ParseError, isAbortError } from './errors.js';
import type { GadgetService } from './gadget-service.js';
import { isGadget, isReview, parseList, parseOne, parsePageResponse } from './parse.js';
import { PER_PAGE } from './types/catalog-query.js';
import type { Page } from './types/catalog-query.js';
import type { Gadget } from './types/gadget.js';
import type { Review } from './types/review.js';

export type FetchFn = typeof fetch;

export type HttpMethod = 'GET' | 'POST' | 'PATCH' | 'DELETE';

export function buildUrl(
  baseUrl: string,
  path: string,
  params: Readonly<Record<string, string>> = {},
): URL {
  const url = new URL(path, baseUrl);
  for (const [name, value] of Object.entries(params)) {
    url.searchParams.set(name, value);
  }
  return url;
}

export function buildSearchParams(query: string): Record<string, string> {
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

export function createRequestInit(
  method: HttpMethod,
  body: unknown,
  signal?: AbortSignal,
): RequestInit {
  const headers: Record<string, string> = { Accept: 'application/json' };
  if (body === undefined) {
    return { method, headers, signal };
  }
  headers['Content-Type'] = 'application/json';
  return { method, headers, body: JSON.stringify(body), signal };
}

export async function requestText(
  fetchFn: FetchFn,
  url: URL,
  init: RequestInit,
): Promise<string> {
  let response: Response;
  let text: string;
  try {
    response = await fetchFn(url, init);
    text = await response.text();
  } catch (error) {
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

export function createHttpService(baseUrl: string, fetchFn: FetchFn = fetch): GadgetService {
  function requestCollection(
    path: string,
    params: Readonly<Record<string, string>>,
    init: RequestInit,
  ): Promise<string> {
    return requestText(fetchFn, buildUrl(baseUrl, path, params), init);
  }

  async function requestGadget(
    id: string,
    init: RequestInit,
    params?: Readonly<Record<string, string>>,
  ): Promise<string> {
    const url = buildUrl(baseUrl, `gadgets/${encodeURIComponent(id)}`, params);
    try {
      return await requestText(fetchFn, url, init);
    } catch (error) {
      if (error instanceof HttpError && error.status === 404) {
        throw new NotFoundError(id);
      }
      throw error;
    }
  }

  async function getList<T>(
    path: string,
    params: Readonly<Record<string, string>>,
    isItem: (value: unknown) => value is T,
    signal?: AbortSignal,
  ): Promise<readonly T[]> {
    const init = createRequestInit('GET', undefined, signal);
    return parseList(await requestCollection(path, params, init), isItem);
  }

  return {
    getGadgets(signal): Promise<readonly Gadget[]> {
      return getList('gadgets', {}, isGadget, signal);
    },
    async getGadget(id, signal): Promise<Gadget> {
      const init = createRequestInit('GET', undefined, signal);
      return parseOne(await requestGadget(id, init), isGadget);
    },
    getGadgetsByCategory(category, signal): Promise<readonly Gadget[]> {
      return getList('gadgets', { category }, isGadget, signal);
    },
    getGadgetsByPrice(category, { min, max }, signal): Promise<readonly Gadget[]> {
      const params = { category, 'price:gte': String(min), 'price:lte': String(max) };
      return getList('gadgets', params, isGadget, signal);
    },
    searchGadgets(query, signal): Promise<readonly Gadget[]> {
      return getList('gadgets', buildSearchParams(query), isGadget, signal);
    },
    async getPage(query, signal): Promise<Page<Gadget>> {
      const init = createRequestInit('GET', undefined, signal);
      const json = await requestCollection('gadgets', buildCatalogParams(query, PER_PAGE), init);
      const page = parsePageResponse(json, isGadget);
      if (page === null) {
        throw new ParseError();
      }
      return page;
    },
    async createGadget(item, signal): Promise<Gadget> {
      const init = createRequestInit('POST', item, signal);
      return parseOne(await requestCollection('gadgets', {}, init), isGadget);
    },
    async updateGadget(id, patch, signal): Promise<Gadget> {
      const init = createRequestInit('PATCH', patch, signal);
      return parseOne(await requestGadget(id, init), isGadget);
    },
    async deleteGadget(id, signal): Promise<void> {
      const init = createRequestInit('DELETE', undefined, signal);
      await requestGadget(id, init, { _dependent: 'reviews' });
    },
    getReviews(gadgetId, signal): Promise<readonly Review[]> {
      return getList('reviews', { gadgetId }, isReview, signal);
    },
  };
}
