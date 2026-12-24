import { requireElement } from './dom.js';
import { openNewItemForm } from './item-form-loader.js';
import { createMockService, readMockOptions } from './mock-service.js';
const service = createMockService(readMockOptions(window.location.search));
void openNewItemForm(service, {
    form: requireElement('#item-form', HTMLFormElement),
    summary: requireElement('#item-form-summary', HTMLElement),
    preview: requireElement('#item-preview', HTMLElement),
    status: requireElement('#item-form-status', HTMLParagraphElement),
});
//# sourceMappingURL=admin-page.js.map