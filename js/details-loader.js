import { findSimilar, getSimilarPriceRange } from './collection.js';
import { renderDetailsState } from './details-view.js';
import { NotFoundError } from './errors.js';
import { connectReviewForm } from './feedback.js';
import { describeError } from './load-state.js';
const SIMILAR_LIMIT = 3;
export async function loadDetails(service, id, signal) {
    const [itemResult, reviewsResult] = await Promise.allSettled([
        service.getGadget(id, signal),
        service.getReviews(id, signal),
    ]);
    if (itemResult.status === 'rejected') {
        throw itemResult.reason;
    }
    const item = itemResult.value;
    const [sameCategory, inPriceRange] = await Promise.all([
        service.getGadgetsByCategory(item.category, signal),
        service.getGadgetsByPrice(item.category, getSimilarPriceRange(item.price), signal),
    ]);
    return {
        item,
        reviews: reviewsResult.status === 'fulfilled' ? reviewsResult.value : null,
        sameCategory,
        similar: findSimilar(inPriceRange, item, SIMILAR_LIMIT),
    };
}
export async function openDetailsPage(service, id, view) {
    if (!id) {
        renderDetailsState(view, { status: 'not-found' });
        return;
    }
    const startedAt = performance.now();
    renderDetailsState(view, { status: 'loading' });
    try {
        renderDetailsState(view, { status: 'success', data: await loadDetails(service, id) });
        connectReviewForm();
        console.log(`Сторінку деталей завантажено за ${Math.round(performance.now() - startedAt)} мс`);
    }
    catch (error) {
        if (error instanceof NotFoundError) {
            renderDetailsState(view, { status: 'not-found' });
            return;
        }
        renderDetailsState(view, { status: 'error', ...describeError(error) });
        console.error(error);
    }
}
//# sourceMappingURL=details-loader.js.map