import { beforeEach, describe, expect, it } from 'vitest';
import type { DetailsData } from '../src/details-loader.js';
import { findRelatedTitles, readItemId, renderDetails, renderNotFound } from '../src/details.js';
import type { DetailsTarget } from '../src/details.js';
import { requireElement } from '../src/dom.js';
import { createSelectionStore } from '../src/selection-store.js';
import { showSelection } from '../src/selection-view.js';
import { COMPARED_KEY } from '../src/storage.js';
import { createGadget, normalizeSpaces } from './helpers.js';
import { getCardTemplate, showDetailsPage } from './page.js';

const item = createGadget({
  variants: [{ name: 'WH-1000XM4', keySpec: 'Bluetooth 5.0', price: 9000 }],
});

let target: DetailsTarget;

function renderItem(data: Partial<DetailsData> = {}): void {
  renderDetails({ item, reviews: [], sameCategory: [], similar: [], ...data }, target);
}

function readText(selector: string): string {
  return normalizeSpaces(requireElement(selector, HTMLElement, target.container).textContent);
}

beforeEach(() => {
  localStorage.clear();
  showDetailsPage();
  target = {
    container: requireElement('#details', HTMLDivElement),
    detailsTemplate: requireElement('#details-template', HTMLTemplateElement),
    reviewTemplate: requireElement('#review-template', HTMLTemplateElement),
    cardTemplate: getCardTemplate(),
  };
});

describe('renderDetails', () => {
  it('показує характеристики й модифікації пристрою', () => {
    renderItem();
    expect(readText('.details__price')).toBe('13 000 ₴');
    expect(readText('.details__model')).toBe('WH-1000XM5');
    expect(readText('.details__variants')).toContain('WH-1000XM4');
  });

  it.each([null, 'http://', 'javascript:alert(1)'])('прибирає фото з адресою %s', (image) => {
    renderItem({ item: createGadget({ image }) });
    expect(target.container.querySelector('.product__figure')).toBeNull();
  });

  it('додає посилання на сайт виробника', () => {
    renderItem();
    const link = requireElement('.details__manufacturer a', HTMLAnchorElement, target.container);
    expect(link.href).toBe('https://www.sony.ua/');
    expect(link.textContent).toBe('www.sony.ua');
  });

  it.each(['javascript:alert(1)', ' JavaScript:alert(1)', 'data:text/html,1'])(
    'виводить небезпечну адресу виробника текстом: %s',
    (manufacturerUrl) => {
      renderItem({ item: createGadget({ manufacturerUrl }) });
      const value = requireElement('.details__manufacturer', HTMLElement, target.container);
      expect(value.textContent).toBe(manufacturerUrl);
      expect(value.children).toHaveLength(0);
    },
  );

  it('прибирає рядок виробника, якщо сайту немає', () => {
    renderItem({ item: createGadget({ manufacturerUrl: null }) });
    expect(target.container.querySelector('.details__manufacturer-row')).toBeNull();
  });

  it('виводить розмітку в характеристиках як текст', () => {
    const specs = '<img src=x onerror=alert(1)>';
    renderItem({ item: createGadget({ specs }) });
    const list = requireElement('.details__specs', HTMLUListElement, target.container);
    expect(list.textContent).toBe(specs);
    expect(list.querySelector('img')).toBeNull();
  });

  it('показує картки схожих пристроїв', () => {
    renderItem({ similar: [createGadget({ id: 'g4' }), createGadget({ id: 'g5' })] });
    expect(target.container.querySelectorAll('.device-card')).toHaveLength(2);
  });

  it('бере список порівняння, збережений у каталозі', () => {
    localStorage.setItem(COMPARED_KEY, '["g1","g2"]');
    renderItem();
    showSelection(target.container, createSelectionStore(localStorage).getSelection());
    expect(
      requireElement('[data-action="compare"]', HTMLButtonElement, target.container).getAttribute(
        'aria-pressed',
      ),
    ).toBe('true');
    expect(readText('#compare-status')).toBe('До порівняння вибрано 2 з 3');
  });
});

describe('допоміжні функції деталей', () => {
  it('читає ідентифікатор з адреси', () => {
    expect(readItemId('?id=g1')).toBe('g1');
    expect(readItemId('')).toBeNull();
  });

  it('пропонує для порівняння інші пристрої того самого типу', () => {
    const items = [
      item,
      createGadget({ id: 'g4', title: 'AirPods' }),
      createGadget({ id: 'g2', category: 'phone' }),
    ];
    expect(findRelatedTitles(items, item)).toEqual(['AirPods']);
  });

  it('показує повідомлення, якщо пристрою немає', () => {
    renderNotFound(target.container, requireElement('#not-found-template', HTMLTemplateElement));
    expect(target.container.textContent).not.toBe('');
  });
});
