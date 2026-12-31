export class ServiceError extends Error {
  constructor(message: string, options?: ErrorOptions) {
    super(message, options);
    this.name = 'ServiceError';
  }
}

export class NotFoundError extends ServiceError {
  readonly id: string;

  constructor(id: string) {
    super(`Пристрій «${id}» не знайдено`);
    this.name = 'NotFoundError';
    this.id = id;
  }
}

export class HttpError extends ServiceError {
  readonly status: number;

  constructor(status: number, path: string) {
    super(`Сервер відповів ${String(status)} на запит ${path}`);
    this.name = 'HttpError';
    this.status = status;
  }
}

export class NetworkError extends ServiceError {
  constructor(options?: ErrorOptions) {
    super('Сервер не відповів на запит', options);
    this.name = 'NetworkError';
  }
}

export class ParseError extends ServiceError {
  constructor(options?: ErrorOptions) {
    super('Сервер повернув некоректні дані', options);
    this.name = 'ParseError';
  }
}

export function toAbortError(signal?: AbortSignal): Error {
  const reason: unknown = signal?.reason;
  return reason instanceof Error ? reason : new DOMException('Операцію скасовано', 'AbortError');
}

export function isTimeoutError(error: unknown): boolean {
  return error instanceof DOMException && error.name === 'TimeoutError';
}

export function isAbortError(error: unknown): boolean {
  return isTimeoutError(error) || (error instanceof DOMException && error.name === 'AbortError');
}
