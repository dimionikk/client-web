import { describe, expect, it } from 'vitest';
import { delay } from '../src/delay.js';
import { createLatestRequest, withTimeout } from '../src/latest-request.js';

describe('createLatestRequest', () => {
  it('скасовує попередній запит, коли починається новий', () => {
    const startRequest = createLatestRequest();
    const first = startRequest();
    const second = startRequest();
    expect(first.aborted).toBe(true);
    expect(second.aborted).toBe(false);
  });
});

describe('withTimeout', () => {
  it('скасовується разом із сигналом сторінки', () => {
    const controller = new AbortController();
    const signal = withTimeout(controller.signal, 60_000);
    controller.abort();
    expect(signal.aborted).toBe(true);
  });
});

describe('delay', () => {
  it('не починає чекати, якщо запит уже скасовано', async () => {
    await expect(delay(60_000, AbortSignal.abort())).rejects.toMatchObject({ name: 'AbortError' });
  });
});
