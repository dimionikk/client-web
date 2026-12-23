import { devices } from './data.js';
import { requireElement } from './dom.js';
import { lookupItem } from './collection.js';
import { readItemId, renderDetailsPage } from './details.js';
const result = lookupItem(devices, readItemId(window.location.search));
renderDetailsPage(result, devices, {
    container: requireElement('#details', HTMLDivElement),
    detailsTemplate: requireElement('#details-template', HTMLTemplateElement),
    notFoundTemplate: requireElement('#not-found-template', HTMLTemplateElement),
    breadcrumb: requireElement('#breadcrumb-current', HTMLLIElement),
});
//# sourceMappingURL=details-page.js.map