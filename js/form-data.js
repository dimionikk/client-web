const IMAGE_FOLDER = 'images/';
export function cleanText(value) {
    return String(value ?? '').trim().replace(/\s+/g, ' ');
}
export function toOptionalText(value) {
    const text = cleanText(value);
    return text === '' ? null : text;
}
export function toNumberOrNull(value) {
    const text = String(value ?? '').trim();
    return text === '' ? null : Number(text);
}
export function toLines(value) {
    return String(value ?? '')
        .split(/\r?\n/)
        .map(cleanText)
        .filter((line) => line !== '');
}
function toImagePath(file, fallback) {
    return file instanceof File && file.size > 0 ? `${IMAGE_FOLDER}${file.name}` : fallback;
}
export function formDataToItem(formData, existing = null) {
    return {
        id: formData.has('id') ? toNumberOrNull(formData.get('id')) : null,
        title: cleanText(formData.get('title')),
        model: cleanText(formData.get('model')),
        category: String(formData.get('category') ?? ''),
        price: toNumberOrNull(formData.get('price')),
        releaseYear: toNumberOrNull(formData.get('releaseYear')),
        addedAt: String(formData.get('addedAt') ?? ''),
        image: toImagePath(formData.get('image'), existing?.image ?? null),
        imageAlt: toOptionalText(formData.get('imageAlt')),
        specs: toLines(formData.get('specs')),
        description: toOptionalText(formData.get('description')),
        inStock: formData.has('inStock'),
        variants: existing?.variants ?? [],
    };
}
function toFieldValue(value) {
    if (Array.isArray(value)) {
        return value.join('\n');
    }
    return value === null || value === undefined ? '' : String(value);
}
export function fillForm(form, item) {
    for (const [name, value] of Object.entries(item)) {
        const field = form.elements.namedItem(name);
        if (field === null) {
            continue;
        }
        if (field.type === 'file') {
            field.value = '';
        }
        else if (field.type === 'checkbox') {
            field.checked = Boolean(value);
        }
        else {
            field.value = toFieldValue(value);
        }
    }
}
//# sourceMappingURL=form-data.js.map