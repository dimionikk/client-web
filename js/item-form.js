import { requireElement } from './dom.js';
import { fillForm, formDataToItem } from './form-data.js';
import { clearFormErrors, handleChange, handleFocusOut, handleInput, renderErrorSummary, showUnknownValue, validateForm, } from './form-validation.js';
import { toIsoDate } from './format.js';
import { handlePreviewClick, renderPreview } from './preview.js';
import { ITEM_DEPENDENTS, createItemRules } from './validators.js';
function getImageField(form) {
    return requireElement('[name="image"]', HTMLInputElement, form);
}
function createItemValidation(form, items, device) {
    const titleField = requireElement('[name="title"]', HTMLInputElement, form);
    const imageField = getImageField(form);
    return {
        rules: createItemRules({ titleMinLength: titleField.minLength }),
        dependents: ITEM_DEPENDENTS,
        getContext: () => ({
            items,
            currentId: device?.id ?? null,
            today: toIsoDate(new Date()),
            image: imageField.value,
            currentImage: device?.image ?? null,
        }),
    };
}
function showErrors({ summary, preview }, errors) {
    renderErrorSummary(summary, errors);
    preview.hidden = true;
    summary.focus();
}
function submitItemForm(elements, validation, device) {
    const { form, summary, preview } = elements;
    const errors = validateForm(form, validation.rules, validation.getContext());
    if (errors.length > 0) {
        showErrors(elements, errors);
        return;
    }
    const result = formDataToItem(new FormData(form), device);
    if (!result.ok) {
        showErrors(elements, showUnknownValue(form, result.field));
        return;
    }
    renderErrorSummary(summary, []);
    const imageFile = getImageField(form).files?.[0] ?? null;
    renderPreview(preview, { id: device?.id ?? null, ...result.item }, imageFile);
    preview.focus();
}
function resetItemForm({ form, summary, preview }) {
    clearFormErrors(form);
    renderErrorSummary(summary, []);
    preview.hidden = true;
}
export function connectItemForm(elements, items, device) {
    const { form, preview } = elements;
    const validation = createItemValidation(form, items, device);
    form.noValidate = true;
    if (device !== null) {
        fillForm(form, device);
    }
    form.addEventListener('input', (event) => handleInput(event.target, validation));
    form.addEventListener('focusout', (event) => handleFocusOut(event.target, validation, event.relatedTarget));
    form.addEventListener('change', (event) => handleChange(event.target, validation));
    form.addEventListener('submit', (event) => {
        event.preventDefault();
        submitItemForm(elements, validation, device);
    });
    form.addEventListener('reset', (event) => {
        if (device !== null) {
            event.preventDefault();
            fillForm(form, device);
        }
        resetItemForm(elements);
    });
    preview.addEventListener('click', (event) => handlePreviewClick(event, preview));
}
//# sourceMappingURL=item-form.js.map