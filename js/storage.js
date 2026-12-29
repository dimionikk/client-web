import { COMPARE_LIMIT } from './config.js';
import { isTheme } from './guards.js';
import { DEFAULT_THEME } from './types/theme.js';
export const FAVORITES_KEY = 'gadget-hub:favorites:v1';
export const COMPARED_KEY = 'gadget-hub:compared:v1';
export const THEME_KEY = 'gadget-hub:theme:v1';
function isStringArray(value) {
    return Array.isArray(value) && value.every((item) => typeof item === 'string');
}
function parseIds(text) {
    if (text === null) {
        return new Set();
    }
    try {
        const data = JSON.parse(text);
        return isStringArray(data) ? new Set(data) : new Set();
    }
    catch {
        return new Set();
    }
}
export function parseFavorites(text) {
    return parseIds(text);
}
export function serializeFavorites(ids) {
    return JSON.stringify([...ids].toSorted());
}
export function parseCompared(text) {
    const ids = parseIds(text);
    return ids.size <= COMPARE_LIMIT ? ids : new Set();
}
export function serializeCompared(ids) {
    return JSON.stringify([...ids]);
}
export function parseTheme(text) {
    return isTheme(text) ? text : DEFAULT_THEME;
}
export function getLocalStorage() {
    try {
        return window.localStorage;
    }
    catch {
        return null;
    }
}
export function readItem(storage, key) {
    try {
        return storage?.getItem(key) ?? null;
    }
    catch {
        return null;
    }
}
export function writeItem(storage, key, value) {
    if (storage === null) {
        return false;
    }
    try {
        storage.setItem(key, value);
        return true;
    }
    catch {
        return false;
    }
}
export function loadFavorites(storage) {
    return parseFavorites(readItem(storage, FAVORITES_KEY));
}
export function saveFavorites(storage, ids) {
    return writeItem(storage, FAVORITES_KEY, serializeFavorites(ids));
}
export function loadCompared(storage) {
    return parseCompared(readItem(storage, COMPARED_KEY));
}
export function saveCompared(storage, ids) {
    return writeItem(storage, COMPARED_KEY, serializeCompared(ids));
}
export function loadTheme(storage) {
    return parseTheme(readItem(storage, THEME_KEY));
}
export function saveTheme(storage, theme) {
    return writeItem(storage, THEME_KEY, theme);
}
//# sourceMappingURL=storage.js.map