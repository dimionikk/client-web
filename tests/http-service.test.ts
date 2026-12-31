import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { HttpError, NetworkError, NotFoundError, ParseError } from '../src/errors.js';
import { createHttpService } from '../src/http-service.js';
import type { FetchFn } from '../src/http-service.js';
import { createRetryingService } from '../src/retry-service.js';
import { createGadget, createQuery } from './helpers.js';

const BASE_URL = 'http://localhost:3000/';
const gadget = createGadget();

const fetchMock = vi.fn<FetchFn>();
const service = createHttpService(BASE_URL, fetchMock);

function respondWith(body: unknown, status = 200): void {
  fetchMock.mockResolvedValueOnce(new Response(JSON.stringify(body), { status }));
}

function readLastRequest(): { url: URL; init: RequestInit | undefined } {
  const [input, init] = fetchMock.mock.lastCall ?? [];
  if (!(input instanceof URL)) {
    throw new Error('Запит не надіслано');
  }
  return { url: input, init };
}

beforeEach(() => {
  fetchMock.mockReset();
});

describe('читання', () => {
  it('повертає пристрій з відповіді сервера', async () => {
    respondWith(gadget);
    await expect(service.getGadget('g1')).resolves.toEqual(gadget);
    expect(readLastRequest().url.href).toBe('http://localhost:3000/gadgets/g1');
  });

  it('передає сторінку й фільтри в адресі', async () => {
    respondWith({ first: 1, prev: 1, pages: 3, items: 14, data: [gadget] });
    const page = await service.getPage(createQuery({ category: 'headphones', page: 2 }));
    expect(page).toEqual({ data: [gadget], page: 2, pages: 3, total: 14 });

    const { searchParams } = readLastRequest().url;
    expect(searchParams.get('_page')).toBe('2');
    expect(searchParams.get('_where')).toBe('{"category":{"eq":"headphones"}}');
  });

  it('передає межі ціни для схожих пристроїв', async () => {
    respondWith([gadget]);
    await service.getGadgetsByPrice('headphones', { min: 8000, max: 12000 });
    expect(readLastRequest().url.search).toBe(
      '?category=headphones&price%3Agte=8000&price%3Alte=12000',
    );
  });

  it('пропускає пошкоджені записи списку', async () => {
    respondWith([gadget, { id: 'g2' }]);
    await expect(service.getGadgets()).resolves.toEqual([gadget]);
  });
});

describe('помилки', () => {
  it('перетворює 404 на NotFoundError', async () => {
    respondWith({}, 404);
    await expect(service.getGadget('g99')).rejects.toThrow(NotFoundError);
  });

  it('зберігає код інших відповідей', async () => {
    respondWith({}, 500);
    await expect(service.getGadgets()).rejects.toMatchObject({ name: 'HttpError', status: 500 });
  });

  it('перетворює збій мережі на NetworkError', async () => {
    fetchMock.mockRejectedValueOnce(new TypeError('Failed to fetch'));
    await expect(service.getGadget('g1')).rejects.toThrow(NetworkError);
  });

  it('не приховує скасування запиту', async () => {
    const abortError = new DOMException('Скасовано', 'AbortError');
    fetchMock.mockRejectedValueOnce(abortError);
    await expect(service.getGadget('g1')).rejects.toBe(abortError);
  });

  it('кидає ParseError для некоректного тіла', async () => {
    fetchMock.mockResolvedValueOnce(new Response('<h1>Помилка</h1>'));
    await expect(service.getGadget('g1')).rejects.toThrow(ParseError);
  });

  it('кидає ParseError, якщо відповідь не є сторінкою', async () => {
    respondWith([gadget]);
    await expect(service.getPage(createQuery())).rejects.toThrow(ParseError);
  });
});

describe('зміни', () => {
  it('створює пристрій методом POST', async () => {
    respondWith(gadget, 201);
    await expect(service.createGadget(gadget)).resolves.toEqual(gadget);
    expect(readLastRequest().init).toMatchObject({
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(gadget),
    });
  });

  it('надсилає лише змінені поля методом PATCH', async () => {
    respondWith({ ...gadget, price: 12000 });
    await service.updateGadget('g1', { price: 12000 });
    expect(readLastRequest().init).toMatchObject({ method: 'PATCH', body: '{"price":12000}' });
  });

  it('видаляє пристрій разом з відгуками', async () => {
    respondWith({});
    await service.deleteGadget('g1');
    const { url, init } = readLastRequest();
    expect(init?.method).toBe('DELETE');
    expect(url.search).toBe('?_dependent=reviews');
  });
});

describe('повтор запитів', () => {
  const retrying = createRetryingService(service);

  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('повторює читання після 503 і повертає дані', async () => {
    respondWith({}, 503);
    respondWith(gadget);
    const request = retrying.getGadget('g1');
    await vi.runAllTimersAsync();
    await expect(request).resolves.toEqual(gadget);
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('не повторює запит після 404', async () => {
    respondWith({}, 404);
    await expect(retrying.getGadget('g99')).rejects.toThrow(NotFoundError);
    expect(fetchMock).toHaveBeenCalledOnce();
  });

  it('не повторює створення, щоб не додати пристрій двічі', async () => {
    respondWith({}, 503);
    await expect(retrying.createGadget(gadget)).rejects.toThrow(HttpError);
    expect(fetchMock).toHaveBeenCalledOnce();
  });
});
