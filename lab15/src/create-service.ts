import { API_BASE_URL, readDataSource } from './config.js';
import type { DataSource } from './config.js';
import type { GadgetService } from './gadget-service.js';
import { createHttpService } from './http-service.js';
import { createMockService, readMockOptions } from './mock-service.js';
import { createRetryingService } from './retry-service.js';

function createSource(source: DataSource, search: string): GadgetService {
  switch (source) {
    case 'api':
      return createHttpService(API_BASE_URL);
    case 'mock':
      return createMockService(readMockOptions(search));
    default: {
      const unreachable: never = source;
      throw new Error(`Невідоме джерело даних ${String(unreachable)}`);
    }
  }
}

export function createService(url: URL): GadgetService {
  return createRetryingService(createSource(readDataSource(url), url.search));
}
