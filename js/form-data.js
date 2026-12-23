import { requireElement } from './dom.js';
import { isFormField } from './form-fields.js';
import { parseOptionalNumber, readText } from './form-values.js';
import { isDeviceType } from './guards.js';
const IMAGE_FOLDER = 'images/';
export function cleanText(text) {
    return text.trim().replace(/\s+/g, ' ');
}
export function toOptionalText(text) {
    const cleaned = cleanText(text);
    return cleaned === '' ? null : cleaned;
}
export function toLines(text) {
    return text
        .split(/\r?\n/)
        .map(cleanText)
        .filter((line) => line !== '');
}
function toImagePath(value, fallback) {
    return value instanceof File && value.size > 0 ? `${IMAGE_FOLDER}${value.name}` : fallback;
}
export function formDataToItem(data, existing = null) {
    const category = readText(data, 'category');
    if (!isDeviceType(category)) {
        return { ok: false, field: 'category' };
    }
    const price = parseOptionalNumber(readText(data, 'price'));
    if (price === null) {
        return { ok: false, field: 'price' };
    }
    const releaseYear = parseOptionalNumber(readText(data, 'releaseYear'));
    if (releaseYear === null) {
        return { ok: false, field: 'releaseYear' };
    }
    return {
        ok: true,
        item: {
            title: cleanText(readText(data, 'title')),
            model: cleanText(readText(data, 'model')),
            category,
            price,
            releaseYear,
            addedAt: readText(data, 'addedAt'),
            image: toImagePath(data.get('image'), existing?.image ?? null),
            imageAlt: toOptionalText(readText(data, 'imageAlt')),
            specs: toLines(readText(data, 'specs')),
            description: toOptionalText(readText(data, 'description')),
            inStock: data.has('inStock'),
            variants: existing?.variants ?? [],
        },
    };
}
function toFieldValues(item) {
    return new Map([
        ['id', String(item.id)],
        ['title', item.title],
        ['model', item.model],
        ['category', item.category],
        ['price', String(item.price)],
        ['releaseYear', String(item.releaseYear)],
        ['addedAt', item.addedAt],
        ['image', ''],
        ['imageAlt', item.imageAlt ?? ''],
        ['specs', item.specs.join('\n')],
        ['description', item.description ?? ''],
    ]);
}
export function fillForm(form, item) {
    for (const [name, value] of toFieldValues(item)) {
        const field = form.elements.namedItem(name);
        if (field instanceof RadioNodeList || isFormField(field)) {
            field.value = value;
        }
    }
    requireElement('[name="inStock"]', HTMLInputElement, form).checked = item.inStock;
}
//# sourceMappingURL=form-data.js.map