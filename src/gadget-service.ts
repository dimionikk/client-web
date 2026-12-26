import type { PriceRange } from './collection.js';
import type { DeviceType, Gadget } from './types/gadget.js';
import type { Review } from './types/review.js';

export interface GadgetService {
  getGadgets(signal?: AbortSignal): Promise<readonly Gadget[]>;
  getGadget(id: string, signal?: AbortSignal): Promise<Gadget>;
  getGadgetsByCategory(
    category: DeviceType,
    signal?: AbortSignal,
  ): Promise<readonly Gadget[]>;
  getGadgetsByPrice(
    category: DeviceType,
    range: PriceRange,
    signal?: AbortSignal,
  ): Promise<readonly Gadget[]>;
  searchGadgets(
    query: string,
    signal?: AbortSignal,
  ): Promise<readonly Gadget[]>;
  getReviews(gadgetId: string, signal?: AbortSignal): Promise<readonly Review[]>;
}
