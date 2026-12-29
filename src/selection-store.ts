import {
  COMPARED_KEY,
  FAVORITES_KEY,
  loadCompared,
  loadFavorites,
  saveCompared,
  saveFavorites,
} from './storage.js';
import type { Selection } from './types/selection.js';

export type SelectionListener = (selection: Selection) => void;

export interface SelectionStore {
  getSelection: () => Selection;
  change: (next: Selection) => boolean;
  reload: () => void;
  subscribe: (listener: SelectionListener) => void;
}

function loadSelection(storage: Storage | null): Selection {
  return { favorites: loadFavorites(storage), compared: loadCompared(storage) };
}

function saveSelection(storage: Storage | null, previous: Selection, next: Selection): boolean {
  const areFavoritesSaved = next.favorites === previous.favorites
    || saveFavorites(storage, next.favorites);
  const isComparedSaved = next.compared === previous.compared
    || saveCompared(storage, next.compared);
  return areFavoritesSaved && isComparedSaved;
}

export function createSelectionStore(storage: Storage | null): SelectionStore {
  let selection = loadSelection(storage);
  const listeners: SelectionListener[] = [];

  function show(next: Selection): void {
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

export function isSelectionKey(key: string | null): boolean {
  return key === null || key === FAVORITES_KEY || key === COMPARED_KEY;
}

export function syncWithOtherTabs(store: SelectionStore): void {
  window.addEventListener('storage', (event) => {
    if (isSelectionKey(event.key)) {
      store.reload();
    }
  });
}
