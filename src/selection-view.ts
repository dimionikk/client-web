import { COMPARE_LIMIT } from './config.js';
import { requireElement } from './dom.js';
import { formatCompareCount } from './format.js';
import { canCompare } from './selection.js';
import type { Selection } from './types/selection.js';

const NOT_SAVED_TEXT = 'Браузер не дав зберегти вибір, тому після закриття сторінки він зникне.';

export function readSelectedId(button: Element): string {
  return button.closest<HTMLElement>('[data-id]')?.dataset.id ?? '';
}

export function updateText(element: HTMLElement, text: string): void {
  if (element.textContent !== text) {
    element.textContent = text;
  }
}

export function showPressedButtons(root: ParentNode, { favorites, compared }: Selection): void {
  for (const button of root.querySelectorAll('[data-action="favorite"]')) {
    button.setAttribute('aria-pressed', String(favorites.has(readSelectedId(button))));
  }
  for (const button of root.querySelectorAll('[data-action="compare"]')) {
    const id = readSelectedId(button);
    button.setAttribute('aria-pressed', String(compared.has(id)));
    button.setAttribute('aria-disabled', String(!canCompare(compared, id)));
  }
}

export function showCompareStatus(root: ParentNode, text: string): HTMLElement {
  const status = requireElement('.selection-panel__status', HTMLParagraphElement, root);
  updateText(status, text);
  return status;
}

export function showSaveResult(root: ParentNode, isSaved: boolean): void {
  updateText(
    requireElement('.selection-panel__error', HTMLParagraphElement, root),
    isSaved ? '' : NOT_SAVED_TEXT,
  );
}

export function showSelection(root: ParentNode, selection: Selection): void {
  showPressedButtons(root, selection);
  if (root.querySelector('.selection-panel') === null) {
    return;
  }
  const count = selection.compared.size;
  showCompareStatus(root, formatCompareCount(count, COMPARE_LIMIT));
  requireElement('.selection-panel__clear', HTMLButtonElement, root).hidden = count === 0;
}
