import { handleActionClick } from './actions.js';
import { createService } from './create-service.js';
import { openDetailsPage } from './details-loader.js';
import type { DetailsView } from './details-view.js';
import { readItemId } from './details.js';
import { requireElement } from './dom.js';
import { connectHeader } from './header.js';
import { showNotice } from './notice.js';
import { showSelection } from './selection-view.js';
import { getLocalStorage } from './storage.js';

const service = createService(new URL(window.location.href));
const store = connectHeader(getLocalStorage());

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

async function open(): Promise<void> {
  await openDetailsPage(service, readItemId(window.location.search), view);
  showSelection(view.container, store.getSelection());
}

view.retryButton.addEventListener('click', () => {
  view.status.focus();
  void open();
});
view.container.addEventListener('click', (event) => {
  handleActionClick(event, view.container, store);
});
store.subscribe((selection) => {
  showSelection(view.container, selection);
});

showNotice(requireElement('#page-notice', HTMLParagraphElement));
void open();
