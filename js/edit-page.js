import { createService } from './create-service.js';
import { readItemId } from './details.js';
import { requireElement } from './dom.js';
import { connectHeader } from './header.js';
import { openEditPage } from './item-form-loader.js';
import { getLocalStorage } from './storage.js';
const service = createService(new URL(window.location.href));
const store = connectHeader(getLocalStorage());
void openEditPage(service, readItemId(window.location.search), {
    container: requireElement('#edit', HTMLDivElement),
    title: requireElement('#edit-title', HTMLHeadingElement),
    breadcrumb: requireElement('#breadcrumb-current', HTMLLIElement),
    form: requireElement('#item-form', HTMLFormElement),
    summary: requireElement('#item-form-summary', HTMLElement),
    saveStatus: requireElement('#item-save-status', HTMLParagraphElement),
    loadStatus: requireElement('#item-form-status', HTMLParagraphElement),
    deleteButton: requireElement('#item-delete', HTMLButtonElement),
    dialog: requireElement('#delete-dialog', HTMLDialogElement),
    dialogName: requireElement('#delete-name', HTMLSpanElement),
    notFoundTemplate: requireElement('#not-found-template', HTMLTemplateElement),
}, store);
//# sourceMappingURL=edit-page.js.map