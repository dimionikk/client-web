import { devices } from './data.js';
import { requireElement } from './dom.js';
import { toIsoDate } from './format.js';
import { formDataToItem } from './form-data.js';
import { handlePreviewClick, renderPreview } from './preview.js';
import { ITEM_DEPENDENTS, createItemRules } from './validators.js';
import { clearFormErrors, handleChange, handleFocusOut, handleInput, renderErrorSummary, showUnknownValue, validateForm, } from './form-validation.js';
const form = requireElement('#item-form', HTMLFormElement);
const summary = requireElement('#item-form-summary', HTMLElement);
const preview = requireElement('#item-preview', HTMLElement);
function getContext() {
    return {
        items: devices,
        currentId: null,
        today: toIsoDate(new Date()),
        image: form.elements.image.value,
        currentImage: null,
    };
}
const validation = {
    rules: createItemRules({ titleMinLength: form.elements.title.minLength }),
    dependents: ITEM_DEPENDENTS,
    getContext,
};
function showErrors(errors) {
    renderErrorSummary(summary, errors);
    preview.hidden = true;
    summary.focus();
}
form.noValidate = true;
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
    const result = formDataToItem(new FormData(form));
    if (!result.ok) {
        showErrors(showUnknownValue(form, result.field));
        return;
    }
    renderErrorSummary(summary, []);
    renderPreview(preview, { id: null, ...result.item }, form.elements.image.files[0] ?? null);
    preview.focus();
});
preview.addEventListener('click', (event) => handlePreviewClick(event, preview));
form.addEventListener('reset', () => {
    clearFormErrors(form);
    renderErrorSummary(summary, []);
    preview.hidden = true;
});
//# sourceMappingURL=admin-page.js.map