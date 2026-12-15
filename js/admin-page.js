import { devices } from './data.js';
import { requireElement } from './dom.js';
import { toIsoDate } from './format.js';
import { ITEM_DEPENDENTS, createItemRules } from './validators.js';
import {
  clearFormErrors,
  handleChange,
  handleFocusOut,
  handleInput,
  validateForm,
} from './form-validation.js';

const form = requireElement('#item-form');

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

form.noValidate = true;

form.addEventListener('input', (event) => handleInput(event.target, validation));
form.addEventListener('focusout', (event) => handleFocusOut(event.target, validation));
form.addEventListener('change', (event) => handleChange(event.target, validation));

form.addEventListener('submit', (event) => {
  event.preventDefault();
  validateForm(form, validation.rules, getContext());
});

form.addEventListener('reset', () => clearFormErrors(form));