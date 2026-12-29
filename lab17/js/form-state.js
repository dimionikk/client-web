import { requireElement } from './dom.js';
import { isFormField } from './form-fields.js';
import { describeError } from './load-state.js';
export function setPending(form, isPending) {
    form.setAttribute('aria-busy', String(isPending));
    for (const button of form.querySelectorAll('button')) {
        button.disabled = isPending;
    }
}
function returnFocus(element) {
    if (document.activeElement === document.body && element instanceof HTMLElement) {
        element.focus();
    }
}
export async function runOperation({ form, saveStatus }, pendingText, operation) {
    const focused = document.activeElement;
    let result = '';
    setPending(form, true);
    saveStatus.textContent = pendingText;
    try {
        result = await operation();
    }
    catch (error) {
        result = describeError(error).message;
        console.error(error);
    }
    setPending(form, false);
    returnFocus(focused);
    saveStatus.textContent = result;
}
function toFieldValues(item) {
    return new Map([
        ['id', item.id],
        ['title', item.title],
        ['model', item.model],
        ['category', item.category],
        ['price', String(item.price)],
        ['releaseYear', String(item.releaseYear)],
        ['addedAt', item.addedAt],
        ['image', ''],
        ['imageAlt', item.imageAlt ?? ''],
        ['specs', item.specs],
        ['description', item.description ?? ''],
    ]);
}
export function fillItemForm(form, item) {
    for (const [name, value] of toFieldValues(item)) {
        const field = form.elements.namedItem(name);
        if (field instanceof RadioNodeList || isFormField(field)) {
            field.value = value;
        }
    }
    requireElement('[name="inStock"]', HTMLInputElement, form).checked = item.inStock;
}
//# sourceMappingURL=form-state.js.map