import { REQUEST_TIMEOUT_MS, RETRY_ATTEMPTS, RETRY_BASE_DELAY_MS } from './config.js';
import { delay } from './delay.js';
import { HttpError, NetworkError, isTimeoutError } from './errors.js';
import { withTimeout } from './latest-request.js';

export interface RetryOptions {
  attempts: number;
  baseDelayMs: number;
  random?: () => number;
  signal?: AbortSignal;
}

const TOO_MANY_REQUESTS = 429;

export function isRetryable(error: unknown, signal?: AbortSignal): boolean {
  if (signal?.aborted) {
    return false;
  }
  if (error instanceof NetworkError) {
    return true;
  }
  if (error instanceof HttpError) {
    return error.status >= 500 || error.status === TOO_MANY_REQUESTS;
  }
  return isTimeoutError(error);
}

export function backoffDelay(
  attempt: number,
  baseDelayMs: number,
  random: () => number = Math.random,
): number {
  const exponential = baseDelayMs * 2 ** (attempt - 1);
  return Math.round(exponential / 2 + random() * (exponential / 2));
}

export async function retry<T>(
  operation: (attempt: number) => Promise<T>,
  { attempts, baseDelayMs, random, signal }: RetryOptions,
): Promise<T> {
  for (let attempt = 1; ; attempt += 1) {
    try {
      return await operation(attempt);
    } catch (error) {
      if (attempt >= attempts || !isRetryable(error, signal)) {
        throw error;
      }
      await delay(backoffDelay(attempt, baseDelayMs, random), signal);
    }
  }
}

export function requestWithRetry<T>(
  request: (signal: AbortSignal) => Promise<T>,
  signal?: AbortSignal,
): Promise<T> {
  return retry(() => request(withTimeout(signal, REQUEST_TIMEOUT_MS)), {
    attempts: RETRY_ATTEMPTS,
    baseDelayMs: RETRY_BASE_DELAY_MS,
    signal,
  });
}
