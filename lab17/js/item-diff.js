export const EDITABLE_FIELDS = [
    'title', 'model', 'category', 'price', 'releaseYear', 'addedAt',
    'image', 'imageAlt', 'specs', 'description', 'inStock', 'variants',
];
function isSameValue(a, b) {
    return JSON.stringify(a) === JSON.stringify(b);
}
function copyField(patch, source, key) {
    patch[key] = source[key];
}
export function diffItem(original, edited) {
    const patch = {};
    for (const key of EDITABLE_FIELDS) {
        if (!isSameValue(original[key], edited[key])) {
            copyField(patch, edited, key);
        }
    }
    return patch;
}
export function isEmptyPatch(patch) {
    return Object.keys(patch).length === 0;
}
//# sourceMappingURL=item-diff.js.map