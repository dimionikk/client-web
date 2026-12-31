import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import themeScript from '../partials/theme-script.html?raw';
import { requireElement } from '../src/dom.js';
import { THEME_KEY } from '../src/storage.js';
import { applyTheme, connectThemeSwitch } from '../src/theme.js';
import { showCatalogPage } from './page.js';

const root = document.documentElement;

function findOption(theme: string): HTMLInputElement {
  return requireElement(`#theme-switch [value="${theme}"]`, HTMLInputElement);
}

beforeEach(() => {
  localStorage.clear();
  applyTheme(root, 'system');
  showCatalogPage();
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('applyTheme', () => {
  it('ставить атрибут для обраної теми й прибирає його для системної', () => {
    applyTheme(root, 'dark');
    expect(root.dataset.theme).toBe('dark');
    applyTheme(root, 'system');
    expect(root.hasAttribute('data-theme')).toBe(false);
  });
});

describe('перемикач теми', () => {
  it('показує збережену тему', () => {
    localStorage.setItem(THEME_KEY, 'light');
    connectThemeSwitch(localStorage);
    expect(findOption('light').checked).toBe(true);
  });

  it('застосовує й зберігає вибір одразу', () => {
    connectThemeSwitch(localStorage);
    findOption('dark').click();
    expect(root.dataset.theme).toBe('dark');
    expect(localStorage.getItem(THEME_KEY)).toBe('dark');
  });

  it('змінює тему й без сховища, але попереджає про це', () => {
    connectThemeSwitch(null);
    findOption('dark').click();
    expect(root.dataset.theme).toBe('dark');
    expect(requireElement('#theme-status', HTMLElement).textContent).toContain('не дав зберегти');
  });

  it('повторює вибір з іншої вкладки', () => {
    connectThemeSwitch(localStorage);
    localStorage.setItem(THEME_KEY, 'dark');
    window.dispatchEvent(new StorageEvent('storage', { key: THEME_KEY }));
    expect(root.dataset.theme).toBe('dark');
    expect(findOption('dark').checked).toBe(true);
  });
});

describe('скрипт теми в head', () => {
  it('читає той самий ключ, що й модуль збереження', () => {
    expect(themeScript).toContain(`localStorage.getItem('${THEME_KEY}')`);
  });
});
