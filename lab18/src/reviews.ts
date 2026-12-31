import { requireElement } from './dom.js';
import { formatDate, formatRating } from './format.js';
import type { Review } from './types/review.js';

const UNAVAILABLE_TEXT = 'Відгуки тимчасово недоступні';
const EMPTY_TEXT = 'Відгуків поки немає';

function createReviewItem(review: Review, template: HTMLTemplateElement): HTMLLIElement {
  const fragment = document.importNode(template.content, true);
  const item = requireElement('.review', HTMLLIElement, fragment);

  requireElement('.review__author', HTMLElement, item).textContent = review.author;
  requireElement('.review__rating', HTMLElement, item).textContent = formatRating(review.rating);
  requireElement('.review__text', HTMLParagraphElement, item).textContent = review.text;

  const date = requireElement('.review__date', HTMLTimeElement, item);
  date.dateTime = review.createdAt;
  date.textContent = formatDate(review.createdAt);

  return item;
}

export function renderReviews(
  root: ParentNode,
  reviews: readonly Review[] | null,
  template: HTMLTemplateElement,
): void {
  const message = requireElement('.reviews__message', HTMLParagraphElement, root);
  const list = requireElement('.reviews__list', HTMLUListElement, root);

  if (reviews === null || reviews.length === 0) {
    message.textContent = reviews === null ? UNAVAILABLE_TEXT : EMPTY_TEXT;
    list.remove();
    return;
  }

  message.remove();
  const newestFirst = reviews.toSorted((a, b) => b.createdAt.localeCompare(a.createdAt));
  list.append(...newestFirst.map((review) => createReviewItem(review, template)));
}
