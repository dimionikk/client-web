import { createService } from './create-service.js';
import { requireElement } from './dom.js';
import { openNewItemForm } from './item-form-loader.js';
const service = createService(new URL(window.location.href));
void openNewItemForm(service, {
    form: requireElement('#item-form', HTMLFormElement),
    summary: requireElement('#item-form-summary', HTMLElement),
    preview: requireElement('#item-preview', HTMLElement),
    status: requireElement('#item-form-status', HTMLParagraphElement),
});
//# sourceMappingURL=admin-page.js.map