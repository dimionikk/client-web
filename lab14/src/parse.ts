import { ParseError } from './errors.js';
import { isDeviceType, isRating } from './guards.js';
import type { Gadget, Variant } from './types/gadget.js';
import type { Review } from './types/review.js';

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isString(value: unknown): value is string {
  return typeof value === 'string';
}

function isNumber(value: unknown): value is number {
  return typeof value === 'number';
}

function isStringOrNull(value: unknown): value is string | null {
  return value === null || isString(value);
}

function isDateText(value: unknown): value is string {
  return isString(value) && !Number.isNaN(Date.parse(value));
}

export function isVariant(value: unknown): value is Variant {
  return isRecord(value)
    && isString(value.name)
    && isString(value.keySpec)
    && isNumber(value.price);
}

export function isGadget(value: unknown): value is Gadget {
  return isRecord(value)
    && isString(value.id)
    && isString(value.title)
    && isString(value.model)
    && isDeviceType(value.category)
    && isNumber(value.price)
    && isNumber(value.releaseYear)
    && isDateText(value.addedAt)
    && isStringOrNull(value.image)
    && isStringOrNull(value.imageAlt)
    && isString(value.specs)
    && isStringOrNull(value.description)
    && typeof value.inStock === 'boolean'
    && Array.isArray(value.variants)
    && value.variants.every(isVariant);
}

export function isReview(value: unknown): value is Review {
  return isRecord(value)
    && isString(value.id)
    && isString(value.gadgetId)
    && isString(value.author)
    && isRating(value.rating)
    && isString(value.text)
    && isDateText(value.createdAt);
}

function parseJson(json: string): unknown {
  try {
    return JSON.parse(json);
  } catch (error) {
    throw new ParseError({ cause: error });
  }
}

export function parseList<T>(
  json: string,
  isItem: (value: unknown) => value is T,
): T[] {
  const data = parseJson(json);
  if (!Array.isArray(data)) {
    throw new ParseError();
  }
  const values: readonly unknown[] = data;
  return values.filter(isItem);
}

export function parseOne<T>(
  json: string,
  isItem: (value: unknown) => value is T,
): T {
  const data = parseJson(json);
  if (!isItem(data)) {
    throw new ParseError();
  }
  return data;
}
