import { devices } from './data.js';
import { requireElement } from './dom.js';
import { handleChange, handleFocusOut, handleInput } from './form-validation.js';
import { createItemValidation, resetItemForm, submitItemForm } from './item-form.js';
import { handlePreviewClick } from './preview.js';
const form = requireElement('#item-form', HTMLFormElement);
const summary = requireElement('#item-form-summary', HTMLElement);
const preview = requireElement('#item-preview', HTMLElement);
const elements = { form, summary, preview };
const validation = createItemValidation(form, devices, null);
form.noValidate = true;
form.addEventListener('input', (event) => handleInput(event.target, validation));
form.addEventListener('focusout', (event) => handleFocusOut(event.target, validation, event.relatedTarget));
form.addEventListener('change', (event) => handleChange(event.target, validation));
form.addEventListener('submit', (event) => {
    event.preventDefault();
    submitItemForm(elements, validation, null);
});
form.addEventListener('reset', () => resetItemForm(elements));
preview.addEventListener('click', (event) => handlePreviewClick(event, preview));
//# sourceMappingURL=admin-page.js.map