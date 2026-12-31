import { beforeEach, describe, expect, it } from 'vitest';
import { requireElement } from '../src/dom.js';
import { readLinkTarget, renderPagination } from '../src/pagination-view.js';
import { showCatalogPage } from './page.js';

let nav: HTMLElement;

function renderPages(page: number, pages: number): string[] {
  renderPagination(nav, { page, pages }, (number) => `https://example.com/?page=${String(number)}`);
  return Array.from(nav.querySelectorAll('.pagination__link'), (link) => link.textContent);
}

beforeEach(() => {
  showCatalogPage();
  nav = requireElement('#pagination', HTMLElement);
});

describe('renderPagination', () => {
  it.each([
    ['першій', 1, ['1', '2', '3', 'Наступна']],
    ['середній', 2, ['Попередня', '1', '2', '3', 'Наступна']],
    ['останній', 3, ['Попередня', '1', '2', '3']],
  ])('показує потрібні посилання на %s сторінці', (_label, page, expected) => {
    expect(renderPages(page, 3)).toEqual(expected);
    expect(nav.querySelector('[aria-current="page"]')?.textContent).toBe(String(page));
  });

  it('ховається, якщо сторінка одна', () => {
    renderPages(1, 1);
    expect(nav.hidden).toBe(true);
  });
});

describe('readLinkTarget', () => {
  function clickLink(options: MouseEventInit): URL | null {
    let target: URL | null = null;
    nav.addEventListener(
      'click',
      (event) => {
        event.preventDefault();
        target = readLinkTarget(event);
      },
      { once: true },
    );
    requireElement('a', HTMLAnchorElement, nav).dispatchEvent(
      new MouseEvent('click', { bubbles: true, cancelable: true, ...options }),
    );
    return target;
  }

  it('повертає адресу для звичайного натискання', () => {
    renderPages(1, 2);
    expect(clickLink({})).toEqual(new URL('https://example.com/?page=2'));
  });

  it('залишає браузеру відкриття в новій вкладці', () => {
    renderPages(1, 2);
    expect(clickLink({ ctrlKey: true })).toBeNull();
  });
});
