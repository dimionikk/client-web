import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { handleActionClick, isPageAction } from '../src/actions.js';
import { renderCatalogState } from '../src/catalog-view.js';
import { requireElement } from '../src/dom.js';
import { connectHeader } from '../src/header.js';
import { showSelection } from '../src/selection-view.js';
import { COMPARED_KEY, FAVORITES_KEY } from '../src/storage.js';
import { createGadget, createQuery } from './helpers.js';
import { createCatalogView, showCatalogPage } from './page.js';

const items = ['g1', 'g2', 'g3', 'g4'].map((id) => createGadget({ id }));

let catalog: HTMLElement;

function findButton(id: string, action: string): HTMLButtonElement {
  return requireElement(`[data-id="${id}"] [data-action="${action}"]`, HTMLButtonElement, catalog);
}

function readText(selector: string): string {
  return requireElement(selector, HTMLElement).textContent;
}

beforeEach(() => {
  localStorage.clear();
  showCatalogPage();
  catalog = requireElement('#catalog', HTMLElement);
  const store = connectHeader(localStorage);
  const data = { data: items, page: 1, pages: 1, total: items.length };
  renderCatalogState(
    createCatalogView(store.getSelection()),
    { status: 'success', data },
    createQuery(),
  );
  catalog.addEventListener('click', (event) => {
    handleActionClick(event, catalog, store);
  });
  store.subscribe((selection) => {
    showSelection(catalog, selection);
  });
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('isPageAction', () => {
  it.each([
    ['compare', true],
    ['Compare', false],
    [undefined, false],
  ])('перевіряє дію %s', (action, expected) => {
    expect(isPageAction(action)).toBe(expected);
  });
});

describe('вибране', () => {
  it('позначає кнопку, оновлює лічильник і зберігає вибір', () => {
    findButton('g2', 'favorite').click();
    expect(findButton('g2', 'favorite').getAttribute('aria-pressed')).toBe('true');
    expect(readText('#favorites-counter')).toBe('У вибраному 1 пристрій');
    expect(localStorage.getItem(FAVORITES_KEY)).toBe('["g2"]');
  });

  it('повідомляє, якщо вибір не вдалося зберегти', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('Сховище переповнене', 'QuotaExceededError');
    });
    findButton('g1', 'favorite').click();
    expect(readText('.selection-panel__error')).toContain('не дав зберегти вибір');
    expect(readText('#favorites-counter')).toBe('У вибраному 1 пристрій');
  });

  it('оновлює кнопки й лічильник після зміни в іншій вкладці', () => {
    localStorage.setItem(FAVORITES_KEY, '["g1","g3"]');
    window.dispatchEvent(new StorageEvent('storage', { key: FAVORITES_KEY }));
    expect(findButton('g3', 'favorite').getAttribute('aria-pressed')).toBe('true');
    expect(readText('#favorites-counter')).toBe('У вибраному 2 пристрої');
  });
});

describe('порівняння', () => {
  beforeEach(() => {
    for (const id of ['g3', 'g1', 'g2']) {
      findButton(id, 'compare').click();
    }
  });

  it('позначає недоступними решту кнопок після трьох пристроїв', () => {
    expect(readText('#compare-status')).toBe('До порівняння вибрано 3 з 3, це максимум');
    expect(findButton('g4', 'compare').getAttribute('aria-disabled')).toBe('true');
    expect(findButton('g1', 'compare').getAttribute('aria-disabled')).toBe('false');
  });

  it('не додає четвертий пристрій і пояснює причину', () => {
    findButton('g4', 'compare').click();
    expect(readText('#compare-status')).toContain('Не більше 3 пристроїв');
    expect(localStorage.getItem(COMPARED_KEY)).toBe('["g3","g1","g2"]');
  });

  it('очищає список однією кнопкою й переносить фокус на повідомлення', () => {
    requireElement('[data-action="clear-compared"]', HTMLButtonElement, catalog).click();
    expect(localStorage.getItem(COMPARED_KEY)).toBe('[]');
    expect(document.activeElement?.id).toBe('compare-status');
    expect(readText('#compare-status')).toBe('Список порівняння очищено');
  });
});

describe('опис картки', () => {
  it('відкривається й закривається тією самою кнопкою', () => {
    const button = findButton('g1', 'toggle-description');
    const description = requireElement('.device-card__description', HTMLElement, catalog);
    button.click();
    expect(description.hidden).toBe(false);
    expect(button.getAttribute('aria-expanded')).toBe('true');
    button.click();
    expect(description.hidden).toBe(true);
  });
});
