export function isFormField(value) {
    return value instanceof HTMLInputElement
        || value instanceof HTMLSelectElement
        || value instanceof HTMLTextAreaElement;
}
export function getFields(form) {
    return Array.from(form.elements).filter(isFormField);
}
//# sourceMappingURL=form-fields.js.map