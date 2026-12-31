import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { HttpError, NetworkError, NotFoundError, ParseError } from '../src/errors.js';
import { backoffDelay, isRetryable, retry } from '../src/retry.js';

const options = { attempts: 3, baseDelayMs: 100, random: () => 1 };

describe('isRetryable', () => {
  it.each<[string, unknown, boolean]>([
    ['збій мережі', new NetworkError(), true],
    ['503', new HttpError(503, '/gadgets'), true],
    ['429', new HttpError(429, '/gadgets'), true],
    ['вичерпаний час', new DOMException('Час вийшов', 'TimeoutError'), true],
    ['400', new HttpError(400, '/gadgets'), false],
    ['відсутній пристрій', new NotFoundError('g99'), false],
    ['некоректні дані', new ParseError(), false],
  ])('визначає, чи варто повторювати: %s', (_label, error, expected) => {
    expect(isRetryable(error)).toBe(expected);
  });

  it('не повторює скасований запит', () => {
    expect(isRetryable(new NetworkError(), AbortSignal.abort())).toBe(false);
  });
});

describe('backoffDelay', () => {
  it.each([
    [1, 100],
    [2, 200],
    [3, 400],
  ])('подвоює паузу після спроби %d', (attempt, expected) => {
    expect(backoffDelay(attempt, 100, () => 1)).toBe(expected);
  });

  it('не скорочує паузу більше ніж удвічі', () => {
    expect(backoffDelay(1, 100, () => 0)).toBe(50);
  });
});

describe('retry', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('чекає паузу й повторює операцію', async () => {
    const operation = vi
      .fn<() => Promise<string>>()
      .mockRejectedValueOnce(new NetworkError())
      .mockResolvedValueOnce('готово');
    const result = retry(operation, options);

    await vi.advanceTimersByTimeAsync(99);
    expect(operation).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(1);
    await expect(result).resolves.toBe('готово');
    expect(operation).toHaveBeenCalledTimes(2);
  });

  it('кидає останню помилку, коли спроби закінчилися', async () => {
    const operation = vi.fn<() => Promise<string>>().mockRejectedValue(new NetworkError());
    const check = expect(retry(operation, options)).rejects.toThrow(NetworkError);
    await vi.runAllTimersAsync();
    await check;
    expect(operation).toHaveBeenCalledTimes(3);
  });

  it('припиняє чекати, якщо запит скасовано', async () => {
    const controller = new AbortController();
    const operation = vi.fn<() => Promise<string>>().mockRejectedValue(new NetworkError());
    const check = expect(
      retry(operation, { ...options, signal: controller.signal }),
    ).rejects.toMatchObject({ name: 'AbortError' });
    await vi.advanceTimersByTimeAsync(50);
    controller.abort();
    await check;
    expect(operation).toHaveBeenCalledOnce();
  });
});
