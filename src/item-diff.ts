import type { GadgetPatch } from './types/gadget-patch.js';
import type { Gadget, NewGadget } from './types/gadget.js';

export const EDITABLE_FIELDS: readonly (keyof NewGadget)[] = [
  'title',
  'model',
  'category',
  'price',
  'releaseYear',
  'addedAt',
  'image',
  'imageAlt',
  'specs',
  'description',
  'manufacturerUrl',
  'inStock',
  'variants',
];

function isSameValue(a: unknown, b: unknown): boolean {
  return JSON.stringify(a) === JSON.stringify(b);
}

function copyField<K extends keyof NewGadget>(
  patch: Partial<Pick<NewGadget, K>>,
  source: Pick<NewGadget, K>,
  key: K,
): void {
  patch[key] = source[key];
}

export function diffItem(original: Gadget, edited: NewGadget): GadgetPatch {
  const patch: GadgetPatch = {};
  for (const key of EDITABLE_FIELDS) {
    if (!isSameValue(original[key], edited[key])) {
      copyField(patch, edited, key);
    }
  }
  return patch;
}

export function isEmptyPatch(patch: GadgetPatch): boolean {
  return Object.keys(patch).length === 0;
}
