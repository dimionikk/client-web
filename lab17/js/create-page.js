import { createService } from './create-service.js';
import { requireElement } from './dom.js';
import { openCreatePage } from './item-form-loader.js';
const service = createService(new URL(window.location.href));
void openCreatePage(service, {
    form: requireElement('#item-form', HTMLFormElement),
    summary: requireElement('#item-form-summary', HTMLElement),
    saveStatus: requireElement('#item-save-status', HTMLParagraphElement),
    loadStatus: requireElement('#item-form-status', HTMLParagraphElement),
    tableBody: requireElement('#items-table-body', HTMLTableSectionElement),
    rowTemplate: requireElement('#items-row-template', HTMLTemplateElement),
});
//# sourceMappingURL=create-page.js.map