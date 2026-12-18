import { devices } from './data.js';
import { requireElement } from './dom.js';
import { NOT_FOUND_TITLE, findDevice, findRelatedTitles, parseDeviceId, renderDetails, renderNotFound, updatePageMeta, } from './details.js';
const container = requireElement('#details');
const detailsTemplate = requireElement('#details-template');
const notFoundTemplate = requireElement('#not-found-template');
const breadcrumb = requireElement('#breadcrumb-current');
const device = findDevice(devices, parseDeviceId(window.location.search));
if (device === null) {
    renderNotFound(container, notFoundTemplate);
    updatePageMeta(NOT_FOUND_TITLE, breadcrumb);
}
else {
    renderDetails(container, device, detailsTemplate, findRelatedTitles(devices, device));
    updatePageMeta(device.title, breadcrumb);
}
//# sourceMappingURL=details-page.js.map