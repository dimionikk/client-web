import { normalize } from './collection.js';
import { HttpError, NetworkError, NotFoundError, isAbortError } from './errors.js';
import type { GadgetService } from './gadget-service.js';
import { isGadget, isReview, parseList, parseOne } from './parse.js';
import type { Gadget } from './types/gadget.js';
import type { Review } from './types/review.js';

export type FetchFn = typeof fetch;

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

export async function requestText(
  fetchFn: FetchFn,
  url: URL,
  signal?: AbortSignal,
): Promise<string> {
  let response: Response;
  let text: string;
  try {
    response = await fetchFn(url, {
      headers: { Accept: 'application/json' },
      signal,
    });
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
  async function getList<T>(
    path: string,
    params: Readonly<Record<string, string>>,
    isItem: (value: unknown) => value is T,
    signal?: AbortSignal,
  ): Promise<readonly T[]> {
    return parseList(await requestText(fetchFn, buildUrl(baseUrl, path, params), signal), isItem);
  }

  return {
    getGadgets(signal): Promise<readonly Gadget[]> {
      return getList('gadgets', {}, isGadget, signal);
    },
    async getGadget(id, signal): Promise<Gadget> {
      const url = buildUrl(baseUrl, `gadgets/${encodeURIComponent(id)}`);
      try {
        return parseOne(await requestText(fetchFn, url, signal), isGadget);
      } catch (error) {
        if (error instanceof HttpError && error.status === 404) {
          throw new NotFoundError(id);
        }
        throw error;
      }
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
    getReviews(gadgetId, signal): Promise<readonly Review[]> {
      return getList('reviews', { gadgetId }, isReview, signal);
    },
  };
}
