import type { PriceRange } from './collection.js';
import type { CatalogQuery, Page } from './types/catalog-query.js';
import type { GadgetPatch } from './types/gadget-patch.js';
import type { DeviceType, Gadget, NewGadget } from './types/gadget.js';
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
  getPage(query: CatalogQuery, signal?: AbortSignal): Promise<Page<Gadget>>;
  createGadget(item: NewGadget, signal?: AbortSignal): Promise<Gadget>;
  updateGadget(
    id: string,
    patch: GadgetPatch,
    signal?: AbortSignal,
  ): Promise<Gadget>;
  deleteGadget(id: string, signal?: AbortSignal): Promise<void>;
  getReviews(gadgetId: string, signal?: AbortSignal): Promise<readonly Review[]>;
}
