import { COMPARE_LIMIT } from './config.js';
function removeId(ids, id) {
    return ids.has(id) ? new Set([...ids].filter((item) => item !== id)) : ids;
}
function toggleId(ids, id) {
    return ids.has(id) ? removeId(ids, id) : new Set([...ids, id]);
}
export function canCompare(compared, id) {
    return compared.has(id) || compared.size < COMPARE_LIMIT;
}
export function toggleFavorite(selection, id) {
    return { ...selection, favorites: toggleId(selection.favorites, id) };
}
export function toggleCompared(selection, id) {
    return canCompare(selection.compared, id)
        ? { ...selection, compared: toggleId(selection.compared, id) }
        : selection;
}
export function clearCompared(selection) {
    return { ...selection, compared: new Set() };
}
export function removeFromSelection({ favorites, compared }, id) {
    return { favorites: removeId(favorites, id), compared: removeId(compared, id) };
}
//# sourceMappingURL=selection.js.map