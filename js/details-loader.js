import { findSimilar } from './collection.js';
import { renderDetailsPage, renderLoading, renderLoadFailure, renderNotFoundPage, } from './details.js';
import { NotFoundError, getLoadErrorText } from './errors.js';
import { connectReviewForm } from './feedback.js';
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
    const sameCategory = await service.getGadgetsByCategory(item.category, signal);
    return {
        item,
        reviews: reviewsResult.status === 'fulfilled' ? reviewsResult.value : null,
        sameCategory,
        similar: findSimilar(sameCategory, item, SIMILAR_LIMIT),
    };
}
export async function openDetailsPage(service, id, page) {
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
    }
    catch (error) {
        if (error instanceof NotFoundError) {
            renderNotFoundPage(page);
            return;
        }
        renderLoadFailure(page, getLoadErrorText(error));
        console.error(error);
    }
}
//# sourceMappingURL=details-loader.js.map