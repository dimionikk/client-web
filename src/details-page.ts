import { createService } from './create-service.js';
import { openDetailsPage } from './details-loader.js';
import type { DetailsView } from './details-view.js';
import { readItemId } from './details.js';
import { requireElement } from './dom.js';
import { showNotice } from './notice.js';

const service = createService(new URL(window.location.href));

const view: DetailsView = {
  container: requireElement('#details', HTMLDivElement),
  title: requireElement('#details-title', HTMLHeadingElement),
  status: requireElement('#details-status', HTMLParagraphElement),
  breadcrumb: requireElement('#breadcrumb-current', HTMLLIElement),
  detailsTemplate: requireElement('#details-template', HTMLTemplateElement),
  reviewTemplate: requireElement('#review-template', HTMLTemplateElement),
  cardTemplate: requireElement('#device-card-template', HTMLTemplateElement),
  notFoundTemplate: requireElement('#not-found-template', HTMLTemplateElement),
  error: requireElement('#details-error', HTMLDivElement),
  errorMessage: requireElement('#details-error-message', HTMLParagraphElement),
  retryButton: requireElement('#details-retry', HTMLButtonElement),
};

function open(): void {
  void openDetailsPage(service, readItemId(window.location.search), view);
}

view.retryButton.addEventListener('click', () => {
  view.status.focus();
  open();
});

showNotice(requireElement('#page-notice', HTMLParagraphElement));
open();
