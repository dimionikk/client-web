import { requireElement, updateText } from './dom.js';
import { formatFavoritesCount } from './format.js';
import { createSelectionStore, syncWithOtherTabs } from './selection-store.js';
import type { SelectionStore } from './selection-store.js';
import { connectThemeSwitch } from './theme.js';

export function connectHeader(storage: Storage | null): SelectionStore {
  connectThemeSwitch(storage);

  const counter = requireElement('#favorites-counter', HTMLParagraphElement);
  const store = createSelectionStore(storage);
  store.subscribe(({ favorites }) => {
    updateText(counter, formatFavoritesCount(favorites.size));
  });
  syncWithOtherTabs(store);
  return store;
}
