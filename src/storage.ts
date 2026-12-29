import { COMPARE_LIMIT } from './config.js';
import { isTheme } from './guards.js';
import { DEFAULT_THEME } from './types/theme.js';
import type { Theme } from './types/theme.js';

export const FAVORITES_KEY = 'gadget-hub:favorites:v1';
export const COMPARED_KEY = 'gadget-hub:compared:v1';
export const THEME_KEY = 'gadget-hub:theme:v1';

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === 'string');
}

function parseIds(text: string | null): ReadonlySet<string> {
  if (text === null) {
    return new Set();
  }
  try {
    const data: unknown = JSON.parse(text);
    return isStringArray(data) ? new Set(data) : new Set();
  } catch {
    return new Set();
  }
}

export function parseFavorites(text: string | null): ReadonlySet<string> {
  return parseIds(text);
}

export function serializeFavorites(ids: ReadonlySet<string>): string {
  return JSON.stringify([...ids].toSorted());
}

export function parseCompared(text: string | null): ReadonlySet<string> {
  const ids = parseIds(text);
  return ids.size <= COMPARE_LIMIT ? ids : new Set();
}

export function serializeCompared(ids: ReadonlySet<string>): string {
  return JSON.stringify([...ids]);
}

export function parseTheme(text: string | null): Theme {
  return isTheme(text) ? text : DEFAULT_THEME;
}

export function getLocalStorage(): Storage | null {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export function readItem(storage: Storage | null, key: string): string | null {
  try {
    return storage?.getItem(key) ?? null;
  } catch {
    return null;
  }
}

export function writeItem(storage: Storage | null, key: string, value: string): boolean {
  if (storage === null) {
    return false;
  }
  try {
    storage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}

export function loadFavorites(storage: Storage | null): ReadonlySet<string> {
  return parseFavorites(readItem(storage, FAVORITES_KEY));
}

export function saveFavorites(storage: Storage | null, ids: ReadonlySet<string>): boolean {
  return writeItem(storage, FAVORITES_KEY, serializeFavorites(ids));
}

export function loadCompared(storage: Storage | null): ReadonlySet<string> {
  return parseCompared(readItem(storage, COMPARED_KEY));
}

export function saveCompared(storage: Storage | null, ids: ReadonlySet<string>): boolean {
  return writeItem(storage, COMPARED_KEY, serializeCompared(ids));
}

export function loadTheme(storage: Storage | null): Theme {
  return parseTheme(readItem(storage, THEME_KEY));
}

export function saveTheme(storage: Storage | null, theme: Theme): boolean {
  return writeItem(storage, THEME_KEY, theme);
}
