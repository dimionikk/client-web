export function readText(data, name) {
    const value = data.get(name);
    return typeof value === 'string' ? value : '';
}
export function normalizePhone(text) {
    return text.replace(/[\s-]/g, '');
}
export function parseOptionalNumber(text) {
    const trimmed = text.trim();
    if (trimmed === '') {
        return null;
    }
    const value = Number(trimmed);
    return Number.isFinite(value) ? value : null;
}
//# sourceMappingURL=form-values.js.map