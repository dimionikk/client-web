import { HttpError, NetworkError, NotFoundError, ParseError, isTimeoutError } from './errors.js';
import { isRetryable } from './retry.js';
import type { Page } from './types/catalog-query.js';

export interface ErrorInfo {
  message: string;
  canRetry: boolean;
}

export type LoadState<T> =
  | { status: 'loading' }
  | { status: 'success'; data: T }
  | { status: 'empty' }
  | ({ status: 'error' } & ErrorInfo);

const UNKNOWN_ERROR_TEXT = 'Не вдалося виконати запит.';

export function describeError(error: unknown): ErrorInfo {
  if (error instanceof NotFoundError) {
    return { message: 'Позицію не знайдено', canRetry: false };
  }
  if (error instanceof NetworkError) {
    return { message: 'Немає з’єднання із сервером. Перевірте мережу.', canRetry: true };
  }
  if (isTimeoutError(error)) {
    return { message: 'Сервер не відповідає.', canRetry: true };
  }
  if (error instanceof ParseError) {
    return { message: 'Сервер повернув некоректні дані.', canRetry: false };
  }
  if (error instanceof HttpError) {
    return error.status >= 500
      ? { message: 'Сервер тимчасово недоступний.', canRetry: true }
      : { message: UNKNOWN_ERROR_TEXT, canRetry: isRetryable(error) };
  }
  return { message: UNKNOWN_ERROR_TEXT, canRetry: true };
}

export function toPageState<T>(page: Page<T>): LoadState<Page<T>> {
  return page.total === 0 ? { status: 'empty' } : { status: 'success', data: page };
}
