import { beforeEach, describe, expect, it } from 'vitest';
import { requireElement, updateText } from '../src/dom.js';

beforeEach(() => {
  document.body.innerHTML = '<main><p id="status">Готово</p></main>';
});

describe('requireElement', () => {
  it('повертає елемент потрібного типу', () => {
    expect(requireElement('#status', HTMLParagraphElement).textContent).toBe('Готово');
  });

  it.each<[string, string, new () => HTMLElement]>([
    ['елемента немає', '#missing', HTMLParagraphElement],
    ['елемент має інший тип', '#status', HTMLButtonElement],
  ])('кидає помилку з селектором, якщо %s', (_label, selector, type) => {
    expect(() => requireElement(selector, type)).toThrow(`Не знайдено елемент ${selector}`);
  });
});

describe('updateText', () => {
  it('не перезаписує той самий текст', () => {
    const status = requireElement('#status', HTMLParagraphElement);
    const textNode = status.firstChild;
    updateText(status, 'Готово');
    expect(status.firstChild).toBe(textNode);
    updateText(status, 'Помилка');
    expect(status.textContent).toBe('Помилка');
  });
});
