import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createSelectionStore, isSelectionKey, syncWithOtherTabs } from '../src/selection-store.js';
import { toggleCompared, toggleFavorite } from '../src/selection.js';
import { COMPARED_KEY, FAVORITES_KEY, THEME_KEY } from '../src/storage.js';

beforeEach(() => {
  localStorage.clear();
});

describe('createSelectionStore', () => {
  it('починає зі збереженого вибору', () => {
    localStorage.setItem(FAVORITES_KEY, '["g1"]');
    localStorage.setItem(COMPARED_KEY, '["g2"]');
    expect(createSelectionStore(localStorage).getSelection()).toEqual({
      favorites: new Set(['g1']),
      compared: new Set(['g2']),
    });
  });

  it('записує зміну й повідомляє підписників', () => {
    const store = createSelectionStore(localStorage);
    const listener = vi.fn();
    store.subscribe(listener);

    expect(store.change(toggleFavorite(store.getSelection(), 'g1'))).toBe(true);
    expect(localStorage.getItem(FAVORITES_KEY)).toBe('["g1"]');
    expect(listener).toHaveBeenCalledTimes(2);
    expect(listener).toHaveBeenLastCalledWith(store.getSelection());
  });

  it('записує лише той список, який змінився', () => {
    const store = createSelectionStore(localStorage);
    store.change(toggleCompared(store.getSelection(), 'g1'));
    expect(localStorage.getItem(COMPARED_KEY)).toBe('["g1"]');
    expect(localStorage.getItem(FAVORITES_KEY)).toBeNull();
  });

  it('тримає вибір у пам’яті, якщо сховища немає', () => {
    const store = createSelectionStore(null);
    expect(store.change(toggleFavorite(store.getSelection(), 'g1'))).toBe(false);
    store.reload();
    expect(store.getSelection().favorites).toEqual(new Set(['g1']));
  });
});

describe('синхронізація між вкладками', () => {
  it.each([
    [FAVORITES_KEY, true],
    [COMPARED_KEY, true],
    [null, true],
    [THEME_KEY, false],
    ['other-project:favorites:v1', false],
  ])('ключ %s стосується вибору: %s', (key, expected) => {
    expect(isSelectionKey(key)).toBe(expected);
  });

  it('перечитує вибір після події storage з іншої вкладки', () => {
    const store = createSelectionStore(localStorage);
    syncWithOtherTabs(store);
    localStorage.setItem(FAVORITES_KEY, '["g7"]');

    window.dispatchEvent(new StorageEvent('storage', { key: 'other-project:cart' }));
    expect(store.getSelection().favorites.size).toBe(0);

    window.dispatchEvent(new StorageEvent('storage', { key: FAVORITES_KEY }));
    expect(store.getSelection().favorites).toEqual(new Set(['g7']));
  });
});
