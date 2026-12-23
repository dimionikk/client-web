import { devices } from './data.js';
import { requireElement } from './dom.js';
import { lookupItem } from './collection.js';
import { NOT_FOUND_TITLE, findRelatedTitles, parseDeviceId, renderDetails, renderNotFound, updatePageMeta, } from './details.js';
const container = requireElement('#details', HTMLDivElement);
const detailsTemplate = requireElement('#details-template', HTMLTemplateElement);
const notFoundTemplate = requireElement('#not-found-template', HTMLTemplateElement);
const breadcrumb = requireElement('#breadcrumb-current', HTMLLIElement);
const result = lookupItem(devices, parseDeviceId(window.location.search));
if (result.status === 'not-found') {
    renderNotFound(container, notFoundTemplate);
    updatePageMeta(NOT_FOUND_TITLE, breadcrumb);
}
else {
    renderDetails(container, result.item, detailsTemplate, findRelatedTitles(devices, result.item));
    updatePageMeta(result.item.title, breadcrumb);
}
//# sourceMappingURL=details-page.js.map