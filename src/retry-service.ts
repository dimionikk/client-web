import { REQUEST_TIMEOUT_MS } from './config.js';
import type { GadgetService } from './gadget-service.js';
import { withTimeout } from './latest-request.js';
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
    getPage: (query, signal) => requestWithRetry(
      (requestSignal) => service.getPage(query, requestSignal),
      signal,
    ),
    createGadget: (item, signal) => service.createGadget(
      item,
      withTimeout(signal, REQUEST_TIMEOUT_MS),
    ),
    updateGadget: (id, patch, signal) => service.updateGadget(
      id,
      patch,
      withTimeout(signal, REQUEST_TIMEOUT_MS),
    ),
    deleteGadget: (id, signal) => service.deleteGadget(
      id,
      withTimeout(signal, REQUEST_TIMEOUT_MS),
    ),
    getReviews: (gadgetId, signal) => requestWithRetry(
      (requestSignal) => service.getReviews(gadgetId, requestSignal),
      signal,
    ),
  };
}
