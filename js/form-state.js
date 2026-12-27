import { requireElement } from './dom.js';
import { isFormField } from './form-fields.js';
import { describeError } from './load-state.js';
export function setPending(form, isPending) {
    form.setAttribute('aria-busy', String(isPending));
    for (const button of form.querySelectorAll('button')) {
        button.disabled = isPending;
    }
}
export async function runOperation({ form, saveStatus }, pendingText, operation) {
    setPending(form, true);
    saveStatus.textContent = pendingText;
    try {
        saveStatus.textContent = await operation();
    }
    catch (error) {
        saveStatus.textContent = describeError(error).message;
        console.error(error);
    }
    finally {
        setPending(form, false);
    }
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