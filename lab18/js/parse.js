import { ParseError } from './errors.js';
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
        && isString(value.id)
        && isString(value.title)
        && isString(value.model)
        && isDeviceType(value.category)
        && isNumber(value.price)
        && isNumber(value.releaseYear)
        && isDateText(value.addedAt)
        && isStringOrNull(value.image)
        && isStringOrNull(value.imageAlt)
        && isString(value.specs)
        && isStringOrNull(value.description)
        && typeof value.inStock === 'boolean'
        && Array.isArray(value.variants)
        && value.variants.every(isVariant);
}
export function isReview(value) {
    return isRecord(value)
        && isString(value.id)
        && isString(value.gadgetId)
        && isString(value.author)
        && isRating(value.rating)
        && isString(value.text)
        && isDateText(value.createdAt);
}
export function isPageResponse(value) {
    return isRecord(value)
        && isNumber(value.first)
        && (value.prev === null || isNumber(value.prev))
        && isNumber(value.pages)
        && isNumber(value.items)
        && Array.isArray(value.data);
}
function parseJson(json) {
    try {
        return JSON.parse(json);
    }
    catch (error) {
        throw new ParseError({ cause: error });
    }
}
export function parseList(json, isItem) {
    const data = parseJson(json);
    if (!Array.isArray(data)) {
        throw new ParseError();
    }
    const values = data;
    return values.filter(isItem);
}
export function parseOne(json, isItem) {
    const data = parseJson(json);
    if (!isItem(data)) {
        throw new ParseError();
    }
    return data;
}
export function parsePageResponse(json, isItem) {
    const response = parseJson(json);
    if (!isPageResponse(response)) {
        return null;
    }
    return {
        data: response.data.filter(isItem),
        page: response.prev === null ? response.first : response.prev + 1,
        pages: response.pages,
        total: response.items,
    };
}
//# sourceMappingURL=parse.js.map