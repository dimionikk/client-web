import { openDetailsPage } from './details-loader.js';
import { readItemId } from './details.js';
import { requireElement } from './dom.js';
import { createMockService, readMockOptions } from './mock-service.js';
const service = createMockService(readMockOptions(window.location.search));
void openDetailsPage(service, readItemId(window.location.search), {
    container: requireElement('#details', HTMLDivElement),
    status: requireElement('#details-status', HTMLParagraphElement),
    breadcrumb: requireElement('#breadcrumb-current', HTMLLIElement),
    detailsTemplate: requireElement('#details-template', HTMLTemplateElement),
    reviewTemplate: requireElement('#review-template', HTMLTemplateElement),
    cardTemplate: requireElement('#device-card-template', HTMLTemplateElement),
    notFoundTemplate: requireElement('#not-found-template', HTMLTemplateElement),
    failureTemplate: requireElement('#load-failure-template', HTMLTemplateElement),
});
//# sourceMappingURL=details-page.js.map