import { COMPARED_KEY, FAVORITES_KEY, loadCompared, loadFavorites, saveCompared, saveFavorites, } from './storage.js';
function loadSelection(storage) {
    return { favorites: loadFavorites(storage), compared: loadCompared(storage) };
}
function saveSelection(storage, previous, next) {
    const areFavoritesSaved = next.favorites === previous.favorites
        || saveFavorites(storage, next.favorites);
    const isComparedSaved = next.compared === previous.compared
        || saveCompared(storage, next.compared);
    return areFavoritesSaved && isComparedSaved;
}
export function createSelectionStore(storage) {
    let selection = loadSelection(storage);
    const listeners = [];
    function show(next) {
        selection = next;
        listeners.forEach((listener) => {
            listener(selection);
        });
    }
    return {
        getSelection: () => selection,
        change(next) {
            const isSaved = saveSelection(storage, selection, next);
            show(next);
            return isSaved;
        },
        reload() {
            if (storage !== null) {
                show(loadSelection(storage));
            }
        },
        subscribe(listener) {
            listeners.push(listener);
            listener(selection);
        },
    };
}
export function isSelectionKey(key) {
    return key === null || key === FAVORITES_KEY || key === COMPARED_KEY;
}
export function syncWithOtherTabs(store) {
    window.addEventListener('storage', (event) => {
        if (isSelectionKey(event.key)) {
            store.reload();
        }
    });
}
//# sourceMappingURL=selection-store.js.map