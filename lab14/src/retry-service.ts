import type { GadgetService } from './gadget-service.js';
import { requestWithRetry } from './retry.js';

export function createRetryingService(service: GadgetService): GadgetService {
  return {
    getGadgets: (signal) => requestWithRetry(
      (requestSignal) => service.getGadgets(requestSignal),
      signal,
    ),
    getGadget: (id, signal) => requestWithRetry(
      (requestSignal) => service.getGadget(id, requestSignal),
      signal,
    ),
    getGadgetsByCategory: (category, signal) => requestWithRetry(
      (requestSignal) => service.getGadgetsByCategory(category, requestSignal),
      signal,
    ),
    getGadgetsByPrice: (category, range, signal) => requestWithRetry(
      (requestSignal) => service.getGadgetsByPrice(category, range, requestSignal),
      signal,
    ),
    searchGadgets: (query, signal) => requestWithRetry(
      (requestSignal) => service.searchGadgets(query, requestSignal),
      signal,
    ),
    getReviews: (gadgetId, signal) => requestWithRetry(
      (requestSignal) => service.getReviews(gadgetId, requestSignal),
      signal,
    ),
  };
}
