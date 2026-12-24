import { ServiceError } from './errors.js';
import { isDeviceType, isRating } from './guards.js';
export function isRecord(value) {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
}
function isString(value) {
    return typeof value === 'string';
}
function isNumber(value) {
    return typeof value === 'number';
}
function isStringOrNull(value) {
    return value === null || isString(value);
}
function isDateText(value) {
    return isString(value) && !Number.isNaN(Date.parse(value));
}
export function isVariant(value) {
    return isRecord(value)
        && isString(value.name)
        && isString(value.keySpec)
        && isNumber(value.price);
}
export function isGadget(value) {
    return isRecord(value)
        && isNumber(value.id)
        && isString(value.title)
        && isString(value.model)
        && isDeviceType(value.category)
        && isNumber(value.price)
        && isNumber(value.releaseYear)
        && isDateText(value.addedAt)
        && isStringOrNull(value.image)
        && isStringOrNull(value.imageAlt)
        && Array.isArray(value.specs)
        && value.specs.every(isString)
        && isStringOrNull(value.description)
        && typeof value.inStock === 'boolean'
        && Array.isArray(value.variants)
        && value.variants.every(isVariant);
}
export function isReview(value) {
    return isRecord(value)
        && isNumber(value.id)
        && isNumber(value.gadgetId)
        && isString(value.author)
        && isRating(value.rating)
        && isString(value.text)
        && isDateText(value.createdAt);
}
export function parseList(json, isItem) {
    const data = JSON.parse(json);
    if (!Array.isArray(data)) {
        return [];
    }
    const values = data;
    return values.filter(isItem);
}
export function parseOne(json, isItem) {
    const data = JSON.parse(json);
    if (!isItem(data)) {
        throw new ServiceError('Сервіс повернув некоректні дані');
    }
    return data;
}
//# sourceMappingURL=parse.js.map