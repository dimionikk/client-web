export class ServiceError extends Error {
    constructor(message, options) {
        super(message, options);
        this.name = 'ServiceError';
    }
}
export class NotFoundError extends ServiceError {
    id;
    constructor(id) {
        super(`Пристрій «${id}» не знайдено`);
        this.name = 'NotFoundError';
        this.id = id;
    }
}
export class HttpError extends ServiceError {
    status;
    constructor(status, path) {
        super(`Сервер відповів ${status} на запит ${path}`);
        this.name = 'HttpError';
        this.status = status;
    }
}
export class NetworkError extends ServiceError {
    constructor(options) {
        super('Сервер не відповів на запит', options);
        this.name = 'NetworkError';
    }
}
export class ParseError extends ServiceError {
    constructor(options) {
        super('Сервер повернув некоректні дані', options);
        this.name = 'ParseError';
    }
}
export function isTimeoutError(error) {
    return error instanceof DOMException && error.name === 'TimeoutError';
}
export function isAbortError(error) {
    return isTimeoutError(error)
        || (error instanceof DOMException && error.name === 'AbortError');
}
export function getLoadErrorText(error) {
    return isTimeoutError(error)
        ? 'Сервіс відповідає надто довго. Перевірте з’єднання й спробуйте оновити сторінку.'
        : 'Сервіс тимчасово недоступний. Спробуйте оновити сторінку за хвилину.';
}
//# sourceMappingURL=errors.js.map