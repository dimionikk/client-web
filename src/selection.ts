import { COMPARE_LIMIT } from './config.js';
import type { Selection } from './types/selection.js';

function removeId(ids: ReadonlySet<string>, id: string): ReadonlySet<string> {
  return ids.has(id) ? new Set([...ids].filter((item) => item !== id)) : ids;
}

function toggleId(ids: ReadonlySet<string>, id: string): ReadonlySet<string> {
  return ids.has(id) ? removeId(ids, id) : new Set([...ids, id]);
}

export function canCompare(compared: ReadonlySet<string>, id: string): boolean {
  return compared.has(id) || compared.size < COMPARE_LIMIT;
}

export function toggleFavorite(selection: Selection, id: string): Selection {
  return { ...selection, favorites: toggleId(selection.favorites, id) };
}

export function toggleCompared(selection: Selection, id: string): Selection {
  return canCompare(selection.compared, id)
    ? { ...selection, compared: toggleId(selection.compared, id) }
    : selection;
}

export function clearCompared(selection: Selection): Selection {
  return { ...selection, compared: new Set() };
}

export function removeFromSelection({ favorites, compared }: Selection, id: string): Selection {
  return { favorites: removeId(favorites, id), compared: removeId(compared, id) };
}
