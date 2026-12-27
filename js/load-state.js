import { HttpError, NetworkError, NotFoundError, ParseError, isTimeoutError } from './errors.js';
import { isRetryable } from './retry.js';
const UNKNOWN_ERROR_TEXT = 'Не вдалося завантажити дані.';
export function describeError(error) {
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
export function toPageState(page) {
    return page.total === 0 ? { status: 'empty' } : { status: 'success', data: page };
}
//# sourceMappingURL=load-state.js.map