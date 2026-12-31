import { beforeEach, describe, expect, it } from 'vitest';
import { renderCatalogState } from '../src/catalog-view.js';
import type { CatalogView } from '../src/catalog-view.js';
import type { Page } from '../src/types/catalog-query.js';
import type { Gadget } from '../src/types/gadget.js';
import { createGadget, createQuery } from './helpers.js';
import { createCatalogView, showCatalogPage } from './page.js';

const items = [
  createGadget({ id: 'g1', price: 1000 }),
  createGadget({ id: 'g2', title: 'Samsung Galaxy S24', category: 'phone', price: 3000 }),
  createGadget({ id: 'g3', title: 'Єнот H2', inStock: false, price: 2000 }),
];

let view: CatalogView;

function createPage(data: readonly Gadget[]): Page<Gadget> {
  return { data, page: 1, pages: 2, total: 9 };
}

function renderItems(data: readonly Gadget[]): void {
  renderCatalogState(view, { status: 'success', data: createPage(data) }, createQuery());
}

function readCardIds(): (string | undefined)[] {
  const cards = view.list.querySelectorAll<HTMLElement>('.device-card');
  return Array.from(cards, (card) => card.dataset.id);
}

beforeEach(() => {
  showCatalogPage();
  view = createCatalogView({ favorites: new Set(['g2']), compared: new Set(['g1', 'g3']) });
});

describe('каталог з даними', () => {
  it('відмальовує всі пристрої в список', () => {
    renderItems(items);
    expect(readCardIds()).toEqual(['g1', 'g2', 'g3']);
    expect(view.status.textContent).toBe('Знайдено 9 пристроїв, сторінка 1 з 2');
    expect(view.pagination.hidden).toBe(false);
  });

  it('позначає вибрані пристрої', () => {
    renderItems(items);
    expect(
      view.list.querySelectorAll('[data-action="favorite"][aria-pressed="true"]'),
    ).toHaveLength(1);
    expect(view.list.querySelectorAll('[data-action="compare"][aria-pressed="true"]')).toHaveLength(
      2,
    );
  });

  it('показує статистику сторінки', () => {
    renderItems(items);
    const readStat = (name: string): string | null | undefined =>
      view.statsList.querySelector(`[data-stat="${name}"]`)?.textContent;
    expect(readStat('count')).toBe('3');
    expect(readStat('in-stock')).toBe('2');
    expect(readStat('categories')).toBe('Телефон: 1, Навушники: 2');
  });

  it('переставляє наявні картки, а не створює їх заново', () => {
    renderItems(items);
    const firstCard = view.list.firstElementChild;
    renderItems(items.toReversed());
    expect(readCardIds()).toEqual(['g3', 'g2', 'g1']);
    expect(view.list.lastElementChild).toBe(firstCard);
  });
});

describe('інші стани каталогу', () => {
  it('показує скелетні картки під час першого завантаження', () => {
    renderCatalogState(view, { status: 'loading' }, createQuery());
    expect(view.list.children).toHaveLength(6);
    expect(view.list.getAttribute('aria-busy')).toBe('true');
    expect(view.status.textContent).toBe('Завантаження…');
  });

  it('залишає старі картки, поки завантажуються нові', () => {
    renderItems(items);
    renderCatalogState(view, { status: 'loading' }, createQuery());
    expect(readCardIds()).toEqual(['g1', 'g2', 'g3']);
  });

  it('пояснює порожній результат і пропонує скинути фільтри', () => {
    renderCatalogState(view, { status: 'empty' }, createQuery({ category: 'tablet' }));
    expect(view.empty.hidden).toBe(false);
    expect(view.resetButton.hidden).toBe(false);
    expect(view.emptyMessage.textContent).toBe('У категорії «Планшет» нічого не знайдено.');
  });

  it.each([
    ['показує', true],
    ['ховає', false],
  ])('%s кнопку повтору залежно від помилки', (_label, canRetry) => {
    renderCatalogState(view, { status: 'error', message: 'Збій', canRetry }, createQuery());
    expect(view.error.hidden).toBe(false);
    expect(view.errorMessage.textContent).toBe('Збій');
    expect(view.retryButton.hidden).toBe(!canRetry);
    expect(view.list.children).toHaveLength(0);
  });
});
