import { describe, expect, it } from 'vitest';
import { NotFoundError, ServiceError } from '../src/errors.js';
import { DEFAULT_MOCK_OPTIONS, createMockService, readMockOptions } from '../src/mock-service.js';
import { createGadget, createQuery } from './helpers.js';

const options = { ...DEFAULT_MOCK_OPTIONS, minDelayMs: 0, maxDelayMs: 0, createId: () => 'new-id' };

describe('readMockOptions', () => {
  it('читає затримку й частоту збоїв з адреси', () => {
    expect(readMockOptions('?delay=50&failureRate=0.5')).toMatchObject({
      minDelayMs: 50,
      maxDelayMs: 50,
      failureRate: 0.5,
    });
  });

  it.each(['?delay=-1&failureRate=2', '?delay=abc&failureRate=abc', ''])(
    'залишає звичайні значення для «%s»',
    (search) => {
      expect(readMockOptions(search)).toEqual(DEFAULT_MOCK_OPTIONS);
    },
  );
});

describe('createMockService', () => {
  it('фільтрує й ділить каталог на сторінки', async () => {
    const page = await createMockService(options).getPage(createQuery({ category: 'phone' }));
    expect(page.total).toBeGreaterThan(0);
    expect(page.data.every(({ category }) => category === 'phone')).toBe(true);
  });

  it('створює, змінює й видаляє пристрій', async () => {
    const service = createMockService(options);
    const created = await service.createGadget(createGadget({ title: 'Новий' }));
    expect(created).toMatchObject({ id: 'new-id', title: 'Новий' });

    await expect(service.updateGadget('new-id', { price: 1 })).resolves.toMatchObject({ price: 1 });
    await service.deleteGadget('new-id');
    await expect(service.getGadget('new-id')).rejects.toThrow(NotFoundError);
  });

  it('імітує збій сервера', async () => {
    const service = createMockService({ ...options, failureRate: 1, random: () => 0 });
    await expect(service.getGadgets()).rejects.toThrow(ServiceError);
  });
});
