import { requireElement, updateText } from './dom.js';
import { THEME_KEY, loadTheme, parseTheme, saveTheme } from './storage.js';
import type { Theme } from './types/theme.js';

const NOT_SAVED_TEXT = 'Браузер не дав зберегти тему, тому на іншій сторінці вона скинеться.';

export function applyTheme(root: HTMLElement, theme: Theme): void {
  if (theme === 'system') {
    delete root.dataset.theme;
  } else {
    root.dataset.theme = theme;
  }
}

export function checkThemeOption(themeSwitch: HTMLFieldSetElement, theme: Theme): void {
  requireElement(`[value="${theme}"]`, HTMLInputElement, themeSwitch).checked = true;
}

export function connectThemeSwitch(storage: Storage | null): void {
  const root = document.documentElement;
  const themeSwitch = requireElement('#theme-switch', HTMLFieldSetElement);
  const status = requireElement('#theme-status', HTMLParagraphElement);
  checkThemeOption(themeSwitch, loadTheme(storage));

  themeSwitch.addEventListener('change', (event) => {
    if (!(event.target instanceof HTMLInputElement)) {
      return;
    }
    const theme = parseTheme(event.target.value);
    applyTheme(root, theme);
    updateText(status, saveTheme(storage, theme) ? '' : NOT_SAVED_TEXT);
  });
  window.addEventListener('storage', (event) => {
    if (event.key === null || event.key === THEME_KEY) {
      const theme = loadTheme(storage);
      applyTheme(root, theme);
      checkThemeOption(themeSwitch, theme);
    }
  });
}
