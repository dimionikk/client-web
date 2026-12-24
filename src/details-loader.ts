import { findSimilar } from './collection.js';
import {
  renderDetailsPage,
  renderLoading,
  renderLoadFailure,
  renderNotFoundPage,
} from './details.js';
import type { DetailsPageElements } from './details.js';
import { NotFoundError, getLoadErrorText } from './errors.js';
import { connectReviewForm } from './feedback.js';
import type { GadgetService } from './gadget-service.js';
import type { Gadget } from './types/gadget.js';
import type { Review } from './types/review.js';

export interface DetailsData {
  item: Gadget;
  reviews: readonly Review[] | null;
  sameCategory: readonly Gadget[];
  similar: readonly Gadget[];
}

const SIMILAR_LIMIT = 3;

export async function loadDetails(
  service: GadgetService,
  id: string,
  signal?: AbortSignal,
): Promise<DetailsData> {
  const [itemResult, reviewsResult] = await Promise.allSettled([
    service.getGadget(id, signal),
    service.getReviews(id, signal),
  ]);
  if (itemResult.status === 'rejected') {
    throw itemResult.reason;
  }
  const item = itemResult.value;
  const sameCategory = await service.getGadgetsByCategory(item.category, signal);
  return {
    item,
    reviews: reviewsResult.status === 'fulfilled' ? reviewsResult.value : null,
    sameCategory,
    similar: findSimilar(sameCategory, item, SIMILAR_LIMIT),
  };
}

export async function openDetailsPage(
  service: GadgetService,
  id: string | null,
  page: DetailsPageElements,
): Promise<void> {
  if (!id) {
    renderNotFoundPage(page);
    return;
  }
  const startedAt = performance.now();
  renderLoading(page);
  try {
    renderDetailsPage(await loadDetails(service, id), page);
    connectReviewForm();
    console.log(`Сторінку деталей завантажено за ${Math.round(performance.now() - startedAt)} мс`);
  } catch (error) {
    if (error instanceof NotFoundError) {
      renderNotFoundPage(page);
      return;
    }
    renderLoadFailure(page, getLoadErrorText(error));
    console.error(error);
  }
}
