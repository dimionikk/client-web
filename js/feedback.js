import { requireElement } from './dom.js';
import { createFeedbackRules } from './validators.js';
import { clearFormErrors, handleChange, handleFocusOut, handleInput, renderErrorSummary, validateForm, } from './form-validation.js';
const SUCCESS_MESSAGE = 'Дякуємо! Відгук надіслано, він з’явиться на сторінці після перевірки.';
const form = document.querySelector('#review-form');
if (form !== null) {
    const summary = requireElement('#review-form-summary', HTMLElement);
    const status = requireElement('#review-status', HTMLParagraphElement);
    const validation = {
        rules: createFeedbackRules({ commentMinLength: form.elements.comment.minLength }),
        dependents: {},
        getContext: () => ({}),
    };
    form.noValidate = true;
    form.addEventListener('input', (event) => handleInput(event.target, validation));
    form.addEventListener('focusout', (event) => handleFocusOut(event.target, validation, event.relatedTarget));
    form.addEventListener('change', (event) => handleChange(event.target, validation));
    form.addEventListener('submit', (event) => {
        event.preventDefault();
        status.textContent = '';
        const errors = validateForm(form, validation.rules, validation.getContext());
        renderErrorSummary(summary, errors);
        if (errors.length > 0) {
            summary.focus();
            return;
        }
        form.reset();
        status.textContent = SUCCESS_MESSAGE;
    });
    form.addEventListener('reset', () => {
        clearFormErrors(form);
        renderErrorSummary(summary, []);
    });
}
//# sourceMappingURL=feedback.js.map