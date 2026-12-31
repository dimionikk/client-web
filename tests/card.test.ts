import { beforeEach, describe, expect, it } from 'vitest';
import { createCard } from '../src/card.js';
import type { CardView } from '../src/card.js';
import { requireElement } from '../src/dom.js';
import type { Gadget } from '../src/types/gadget.js';
import { createGadget, normalizeSpaces } from './helpers.js';
import { getCardTemplate, showCatalogPage } from './page.js';

const view: CardView = { query: '', photoPriority: 'high' };

function renderCard(fields: Partial<Gadget> = {}, index = 0): HTMLLIElement {
  return createCard(createGadget(fields), getCardTemplate(), view, index);
}

function readText(card: HTMLElement, selector: string): string {
  return normalizeSpaces(requireElement(selector, HTMLElement, card).textContent.trim());
}

beforeEach(() => {
  showCatalogPage();
});

describe('createCard', () => {
  it('заповнює картку даними пристрою', () => {
    const card = renderCard();
    expect(readText(card, '.device-card__link')).toBe('Sony WH-1000XM5');
    expect(readText(card, '.device-card__price')).toBe('13 000 ₴');
    expect(readText(card, '.device-card__category')).toBe('Навушники');
    expect(readText(card, '.device-card__stock')).toBe('Є в наявності');
    expect(readText(card, '.device-card__added')).toBe('10 березня 2025 р.');
    expect(requireElement('.device-card', HTMLElement, card).dataset.id).toBe('g1');
  });

  it('веде на сторінку деталей пристрою', () => {
    const link = requireElement('.device-card__link', HTMLAnchorElement, renderCard({ id: 'g7' }));
    expect(link.href).toMatch(/details\.html\?id=g7$/);
  });

  it('додає окремий рядок для кожної характеристики', () => {
    const specs = requireElement('.device-card__specs', HTMLDListElement, renderCard());
    const values = Array.from(specs.querySelectorAll('dd'), (value) => value.textContent);
    expect(values.slice(-2)).toEqual(['Bluetooth 5.2', 'Вага 250 г']);
  });

  it('виводить розмітку в назві як текст', () => {
    const title = '<img src=x onerror=alert(1)>';
    const link = requireElement('.device-card__link', HTMLAnchorElement, renderCard({ title }));
    expect(link.textContent).toBe(title);
    expect(link.children).toHaveLength(0);
  });

  it.each([null, 'http://', 'javascript:alert(1)'])('прибирає зображення з адресою %s', (image) => {
    expect(renderCard({ image }).querySelector('img')).toBeNull();
  });

  it.each([
    [0, 'eager'],
    [2, 'eager'],
    [3, 'lazy'],
  ])('фото картки з індексом %d завантажує в режимі %s', (index, loading) => {
    const image = requireElement('.device-card__image', HTMLImageElement, renderCard({}, index));
    expect(image.loading).toBe(loading);
  });

  it('називає кнопки разом із назвою пристрою', () => {
    const button = requireElement('[data-action="favorite"]', HTMLButtonElement, renderCard());
    expect(button.getAttribute('aria-labelledby')).toBe('favorite-title-g1 title-g1');
  });

  it('кидає зрозумілу помилку, якщо в шаблоні немає елемента', () => {
    const template = getCardTemplate();
    template.content.querySelector('.device-card__price')?.remove();
    expect(() => renderCard()).toThrow('Не знайдено елемент .device-card__price data');
  });
});
