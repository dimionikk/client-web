import { lookupItem } from './collection.js';
import { devices } from './data.js';
import { NOT_FOUND_TITLE, readItemId, renderNotFound, updatePageMeta } from './details.js';
import { requireElement } from './dom.js';
import { fillForm } from './form-data.js';
import { handleChange, handleFocusOut, handleInput } from './form-validation.js';
import { createItemValidation, resetItemForm, submitItemForm } from './item-form.js';
import { handlePreviewClick } from './preview.js';
const breadcrumb = requireElement('#breadcrumb-current', HTMLLIElement);
function showNotFound() {
    const container = requireElement('#edit', HTMLDivElement);
    const template = requireElement('#not-found-template', HTMLTemplateElement);
    renderNotFound(container, template);
    updatePageMeta(NOT_FOUND_TITLE, breadcrumb);
}
function startEditing(device) {
    const pageTitle = `Редагування: ${device.title}`;
    requireElement('#edit-title', HTMLHeadingElement).textContent = pageTitle;
    updatePageMeta(pageTitle, breadcrumb);
    const form = requireElement('#item-form', HTMLFormElement);
    const summary = requireElement('#item-form-summary', HTMLElement);
    const preview = requireElement('#item-preview', HTMLElement);
    const elements = { form, summary, preview };
    const validation = createItemValidation(form, devices, device);
    form.noValidate = true;
    fillForm(form, device);
    form.addEventListener('input', (event) => handleInput(event.target, validation));
    form.addEventListener('focusout', (event) => handleFocusOut(event.target, validation, event.relatedTarget));
    form.addEventListener('change', (event) => handleChange(event.target, validation));
    form.addEventListener('submit', (event) => {
        event.preventDefault();
        submitItemForm(elements, validation, device);
    });
    form.addEventListener('reset', (event) => {
        event.preventDefault();
        fillForm(form, device);
        resetItemForm(elements);
    });
    preview.addEventListener('click', (event) => handlePreviewClick(event, preview));
}
const result = lookupItem(devices, readItemId(window.location.search));
if (result.status === 'found') {
    startEditing(result.item);
}
else {
    showNotFound();
}
//# sourceMappingURL=admin-edit-page.js.map