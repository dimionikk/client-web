import { requireElement } from './dom.js';
import { normalizePhone } from './form-values.js';
import { clearFormErrors, handleChange, handleFocusOut, handleInput, renderErrorSummary, validateForm, } from './form-validation.js';
import { toIsoDate } from './format.js';
import { createFeedbackRules } from './validators.js';
const SUCCESS_MESSAGE = 'Дякуємо! Відгук надіслано, він з’явиться на сторінці після перевірки.';
function createReviewValidation(form) {
    const comment = requireElement('[name="comment"]', HTMLTextAreaElement, form);
    return {
        rules: createFeedbackRules({ commentMinLength: comment.minLength }),
        dependents: new Map(),
        getContext: () => ({
            items: [],
            currentId: null,
            today: toIsoDate(new Date()),
            image: '',
            currentImage: null,
        }),
    };
}
function connectReviewForm(form) {
    const summary = requireElement('#review-form-summary', HTMLElement);
    const status = requireElement('#review-status', HTMLParagraphElement);
    const phone = requireElement('[name="phone"]', HTMLInputElement, form);
    const validation = createReviewValidation(form);
    form.noValidate = true;
    phone.addEventListener('change', () => {
        phone.value = normalizePhone(phone.value);
    });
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
const reviewForm = document.querySelector('#review-form');
if (reviewForm instanceof HTMLFormElement) {
    connectReviewForm(reviewForm);
}
//# sourceMappingURL=feedback.js.map