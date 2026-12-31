import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  COMPARED_KEY,
  FAVORITES_KEY,
  THEME_KEY,
  getLocalStorage,
  loadCompared,
  loadFavorites,
  loadTheme,
  parseCompared,
  parseFavorites,
  parseTheme,
  saveCompared,
  saveFavorites,
  saveTheme,
  serializeCompared,
  serializeFavorites,
} from '../src/storage.js';

const DAMAGED: [string, string | null][] = [
  ['немає значення', null],
  ['некоректний JSON', '{broken'],
  ['не масив', '{"a":1}'],
  ['масив не рядків', '[1,2]'],
  ['змішаний масив', '["g1",2]'],
];

beforeEach(() => {
  localStorage.clear();
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('розбір вибраного', () => {
  it('читає масив ідентифікаторів і прибирає повтори', () => {
    expect(parseFavorites('["g1","g2","g1"]')).toEqual(new Set(['g1', 'g2']));
  });

  it.each(DAMAGED)('повертає порожню множину: %s', (_label, text) => {
    expect(parseFavorites(text).size).toBe(0);
  });

  it('записує ідентифікатори впорядкованими', () => {
    expect(serializeFavorites(new Set(['g2', 'g1']))).toBe('["g1","g2"]');
  });
});

describe('розбір порівняння', () => {
  it('зберігає порядок вибору', () => {
    expect(serializeCompared(new Set(['g3', 'g1']))).toBe('["g3","g1"]');
    expect([...parseCompared('["g3","g1"]')]).toEqual(['g3', 'g1']);
  });

  it.each([...DAMAGED, ['більше трьох пристроїв', '["g1","g2","g3","g4"]']] as const)(
    'повертає порожній список: %s',
    (_label, text) => {
      expect(parseCompared(text).size).toBe(0);
    },
  );
});

describe('розбір теми', () => {
  it.each([
    ['light', 'light'],
    ['dark', 'dark'],
    ['system', 'system'],
    ['purple', 'system'],
    [null, 'system'],
  ])('читає %s як %s', (text, expected) => {
    expect(parseTheme(text)).toBe(expected);
  });
});

describe('читання й запис', () => {
  it('повертає збережені значення', () => {
    expect(saveFavorites(localStorage, new Set(['g2', 'g1']))).toBe(true);
    expect(saveCompared(localStorage, new Set(['g3']))).toBe(true);
    expect(saveTheme(localStorage, 'dark')).toBe(true);

    expect(loadFavorites(localStorage)).toEqual(new Set(['g1', 'g2']));
    expect(loadCompared(localStorage)).toEqual(new Set(['g3']));
    expect(loadTheme(localStorage)).toBe('dark');
  });

  it('використовує ключі з префіксом проєкту й версією', () => {
    expect([FAVORITES_KEY, COMPARED_KEY, THEME_KEY]).toEqual([
      'gadget-hub:favorites:v1',
      'gadget-hub:compared:v1',
      'gadget-hub:theme:v1',
    ]);
  });

  it('повертає false, якщо сховище переповнене', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('Сховище переповнене', 'QuotaExceededError');
    });
    expect(saveFavorites(localStorage, new Set(['g1']))).toBe(false);
  });

  it('повертає значення за замовчуванням, якщо читання заборонене', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new DOMException('Доступ заборонено', 'SecurityError');
    });
    expect(loadFavorites(localStorage).size).toBe(0);
    expect(loadTheme(localStorage)).toBe('system');
  });
});

describe('getLocalStorage', () => {
  it('повертає сховище браузера', () => {
    expect(getLocalStorage()).toBe(localStorage);
  });

  it('повертає null, якщо браузер забороняє доступ', () => {
    vi.spyOn(window, 'localStorage', 'get').mockImplementation(() => {
      throw new DOMException('Доступ заборонено', 'SecurityError');
    });
    expect(getLocalStorage()).toBeNull();
  });

  it('дозволяє працювати без сховища', () => {
    expect(loadFavorites(null).size).toBe(0);
    expect(saveFavorites(null, new Set(['g1']))).toBe(false);
  });
});
