import { describe, expect, it } from 'vitest';
import { loadDetails } from '../src/details-loader.js';
import { NetworkError, NotFoundError } from '../src/errors.js';
import type { GadgetService } from '../src/gadget-service.js';
import { DEFAULT_MOCK_OPTIONS, createMockService } from '../src/mock-service.js';

const service = createMockService({ ...DEFAULT_MOCK_OPTIONS, minDelayMs: 0, maxDelayMs: 0 });

describe('loadDetails', () => {
  it('збирає пристрій, пристрої того самого типу й не більше трьох схожих', async () => {
    const { item, sameCategory, similar } = await loadDetails(service, 'g2');
    expect(item.id).toBe('g2');
    expect(sameCategory.every(({ category }) => category === item.category)).toBe(true);
    expect(similar.length).toBeLessThanOrEqual(3);
    expect(similar.some(({ id }) => id === 'g2')).toBe(false);
  });

  it('показує пристрій і без відгуків, якщо їх не вдалося завантажити', async () => {
    const withoutReviews: GadgetService = {
      ...service,
      getReviews: () => Promise.reject(new NetworkError()),
    };
    await expect(loadDetails(withoutReviews, 'g2')).resolves.toMatchObject({
      item: { id: 'g2' },
      reviews: null,
    });
  });

  it('передає помилку, якщо пристрою немає', async () => {
    await expect(loadDetails(service, 'g99')).rejects.toThrow(NotFoundError);
  });
});
