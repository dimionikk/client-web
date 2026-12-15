import { devices } from './data.js';
import { requireElement } from './dom.js';
import { toIsoDate } from './format.js';
import { createItemRules } from './validators.js';
import { clearFormErrors, validateForm } from './form-validation.js';

const form = requireElement('#item-form');
const rules = createItemRules({ titleMinLength: form.elements.title.minLength });

function getContext() {
  return {
    items: devices,
    currentId: null,
    today: toIsoDate(new Date()),
    image: form.elements.image.value,
    currentImage: null,
  };
}

form.noValidate = true;

form.addEventListener('submit', (event) => {
  event.preventDefault();
  validateForm(form, rules, getContext());
});

form.addEventListener('reset', () => clearFormErrors(form));
