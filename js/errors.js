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
export function isAbortError(error) {
    return error instanceof DOMException
        && (error.name === 'AbortError' || error.name === 'TimeoutError');
}
export function getLoadErrorText(error) {
    return error instanceof DOMException && error.name === 'TimeoutError'
        ? 'Сервіс відповідає надто довго. Перевірте з’єднання й спробуйте оновити сторінку.'
        : 'Сервіс тимчасово недоступний. Спробуйте оновити сторінку за хвилину.';
}
//# sourceMappingURL=errors.js.map