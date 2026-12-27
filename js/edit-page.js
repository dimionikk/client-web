import { createService } from './create-service.js';
import { readItemId } from './details.js';
import { requireElement } from './dom.js';
import { openEditPage } from './item-form-loader.js';
const service = createService(new URL(window.location.href));
void openEditPage(service, readItemId(window.location.search), {
    container: requireElement('#edit', HTMLDivElement),
    title: requireElement('#edit-title', HTMLHeadingElement),
    breadcrumb: requireElement('#breadcrumb-current', HTMLLIElement),
    form: requireElement('#item-form', HTMLFormElement),
    summary: requireElement('#item-form-summary', HTMLElement),
    saveStatus: requireElement('#item-save-status', HTMLParagraphElement),
    loadStatus: requireElement('#item-form-status', HTMLParagraphElement),
    notFoundTemplate: requireElement('#not-found-template', HTMLTemplateElement),
});
//# sourceMappingURL=edit-page.js.map