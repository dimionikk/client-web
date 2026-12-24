import { readItemId } from './details.js';
import { requireElement } from './dom.js';
import { openEditItemForm } from './item-form-loader.js';
import { createMockService, readMockOptions } from './mock-service.js';
const service = createMockService(readMockOptions(window.location.search));
void openEditItemForm(service, readItemId(window.location.search), {
    container: requireElement('#edit', HTMLDivElement),
    title: requireElement('#edit-title', HTMLHeadingElement),
    breadcrumb: requireElement('#breadcrumb-current', HTMLLIElement),
    form: requireElement('#item-form', HTMLFormElement),
    summary: requireElement('#item-form-summary', HTMLElement),
    preview: requireElement('#item-preview', HTMLElement),
    status: requireElement('#item-form-status', HTMLParagraphElement),
    notFoundTemplate: requireElement('#not-found-template', HTMLTemplateElement),
});
//# sourceMappingURL=admin-edit-page.js.map