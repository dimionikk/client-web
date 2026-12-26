import { API_BASE_URL, readDataSource } from './config.js';
import { createHttpService } from './http-service.js';
import { createMockService, readMockOptions } from './mock-service.js';
import { createRetryingService } from './retry-service.js';
function createSource(source, search) {
    switch (source) {
        case 'api':
            return createHttpService(API_BASE_URL);
        case 'mock':
            return createMockService(readMockOptions(search));
        default: {
            const unreachable = source;
            throw new Error(`Невідоме джерело даних ${String(unreachable)}`);
        }
    }
}
export function createService(url) {
    return createRetryingService(createSource(readDataSource(url), url.search));
}
//# sourceMappingURL=create-service.js.map