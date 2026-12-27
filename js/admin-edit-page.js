import { createService } from './create-service.js';
import { readItemId } from './details.js';
import { requireElement } from './dom.js';
import { openEditItemForm } from './item-form-loader.js';
const service = createService(new URL(window.location.href));
void openEditItemForm(service, readItemId(window.location.search), {
    container: requireElement('#edit', HTMLDivElement),
    title: requireElement('#edit-title', HTMLHeadingElement),
    breadcrumb: requireElement('#breadcrumb-current', HTMLLIElement),
    form: requireElement('#item-form', HTMLFormElement),
    summary: requireElement('#item-form-summary', HTMLElement),
    preview: requireElement('#item-preview', HTMLElement),
    saveStatus: requireElement('#item-save-status', HTMLParagraphElement),
    loadStatus: requireElement('#item-form-status', HTMLParagraphElement),
    notFoundTemplate: requireElement('#not-found-template', HTMLTemplateElement),
});
//# sourceMappingURL=admin-edit-page.js.map