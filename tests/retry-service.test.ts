import { describe, expect, it } from 'vitest';
import type { GadgetService } from '../src/gadget-service.js';
import { DEFAULT_MOCK_OPTIONS, createMockService } from '../src/mock-service.js';
import { createRetryingService } from '../src/retry-service.js';
import { createGadget, createQuery } from './helpers.js';

function createSource(): GadgetService {
  return createMockService({
    ...DEFAULT_MOCK_OPTIONS,
    minDelayMs: 0,
    maxDelayMs: 0,
    createId: () => 'new-id',
  });
}

describe('createRetryingService', () => {
  it.each<[string, (service: GadgetService) => Promise<unknown>]>([
    ['getGadgets', (service) => service.getGadgets()],
    ['getGadget', (service) => service.getGadget('g1')],
    ['getGadgetsByCategory', (service) => service.getGadgetsByCategory('phone')],
    [
      'getGadgetsByPrice',
      (service) => service.getGadgetsByPrice('phone', { min: 10000, max: 20000 }),
    ],
    ['getPage', (service) => service.getPage(createQuery({ page: 2 }))],
    ['getReviews', (service) => service.getReviews('g1')],
    ['createGadget', (service) => service.createGadget(createGadget())],
    ['updateGadget', (service) => service.updateGadget('g1', { price: 1 })],
    ['deleteGadget', (service) => service.deleteGadget('g1')],
  ])('передає аргументи й результат методу %s без змін', async (_name, call) => {
    const expected = await call(createSource());
    await expect(call(createRetryingService(createSource()))).resolves.toEqual(expected);
  });
});
