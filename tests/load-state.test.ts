import { describe, expect, it } from 'vitest';
import { HttpError, NetworkError, NotFoundError, ParseError } from '../src/errors.js';
import { describeError, toPageState } from '../src/load-state.js';
import { createGadget } from './helpers.js';

describe('describeError', () => {
  it.each<[unknown, string, boolean]>([
    [new NotFoundError('g99'), 'Позицію не знайдено', false],
    [new NetworkError(), 'Немає з’єднання із сервером. Перевірте мережу.', true],
    [new DOMException('Час вийшов', 'TimeoutError'), 'Сервер не відповідає.', true],
    [new ParseError(), 'Сервер повернув некоректні дані.', false],
    [new HttpError(503, '/gadgets'), 'Сервер тимчасово недоступний.', true],
    [new HttpError(400, '/gadgets'), 'Не вдалося виконати запит.', false],
    [new Error('щось інше'), 'Не вдалося виконати запит.', true],
  ])('пояснює помилку: %s', (error, message, canRetry) => {
    expect(describeError(error)).toEqual({ message, canRetry });
  });
});

describe('toPageState', () => {
  it('відрізняє порожній результат від сторінки з даними', () => {
    const page = { data: [createGadget()], page: 1, pages: 1, total: 1 };
    expect(toPageState(page)).toEqual({ status: 'success', data: page });
    expect(toPageState({ ...page, data: [], total: 0 })).toEqual({ status: 'empty' });
  });
});
