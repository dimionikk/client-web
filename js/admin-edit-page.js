import { devices } from './data.js';
import { requireElement } from './dom.js';
import { toIsoDate } from './format.js';
import { fillForm, formDataToItem } from './form-data.js';
import { handlePreviewClick, renderPreview } from './preview.js';
import { ITEM_DEPENDENTS, createItemRules } from './validators.js';
import { lookupItem } from './collection.js';
import { NOT_FOUND_TITLE, readItemId, renderNotFound, updatePageMeta, } from './details.js';
import { clearFormErrors, handleChange, handleFocusOut, handleInput, renderErrorSummary, showUnknownValue, validateForm, } from './form-validation.js';
const container = requireElement('#edit', HTMLDivElement);
const notFoundTemplate = requireElement('#not-found-template', HTMLTemplateElement);
const breadcrumb = requireElement('#breadcrumb-current', HTMLLIElement);
const result = lookupItem(devices, readItemId(window.location.search));
if (result.status === 'not-found') {
    renderNotFound(container, notFoundTemplate);
    updatePageMeta(NOT_FOUND_TITLE, breadcrumb);
}
else {
    const device = result.item;
    const pageTitle = `Редагування: ${device.title}`;
    requireElement('#edit-title', HTMLHeadingElement).textContent = pageTitle;
    updatePageMeta(pageTitle, breadcrumb);
    const form = requireElement('#item-form', HTMLFormElement);
    const summary = requireElement('#item-form-summary', HTMLElement);
    const preview = requireElement('#item-preview', HTMLElement);
    const getContext = () => ({
        items: devices,
        currentId: device.id,
        today: toIsoDate(new Date()),
        image: form.elements.image.value,
        currentImage: device.image,
    });
    const validation = {
        rules: createItemRules({ titleMinLength: form.elements.title.minLength }),
        dependents: ITEM_DEPENDENTS,
        getContext,
    };
    const showErrors = (errors) => {
        renderErrorSummary(summary, errors);
        preview.hidden = true;
        summary.focus();
    };
    form.noValidate = true;
    fillForm(form, device);
    form.addEventListener('input', (event) => handleInput(event.target, validation));
    form.addEventListener('focusout', (event) => handleFocusOut(event.target, validation, event.relatedTarget));
    form.addEventListener('change', (event) => handleChange(event.target, validation));
    form.addEventListener('submit', (event) => {
        event.preventDefault();
        const errors = validateForm(form, validation.rules, getContext());
        if (errors.length > 0) {
            showErrors(errors);
            return;
        }
        const parsed = formDataToItem(new FormData(form), device);
        if (!parsed.ok) {
            showErrors(showUnknownValue(form, parsed.field));
            return;
        }
        renderErrorSummary(summary, []);
        renderPreview(preview, { id: device.id, ...parsed.item }, form.elements.image.files[0] ?? null);
        preview.focus();
    });
    form.addEventListener('reset', (event) => {
        event.preventDefault();
        fillForm(form, device);
        clearFormErrors(form);
        renderErrorSummary(summary, []);
        preview.hidden = true;
    });
    preview.addEventListener('click', (event) => handlePreviewClick(event, preview));
}
//# sourceMappingURL=admin-edit-page.js.map