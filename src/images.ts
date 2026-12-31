import { toSafeUrl } from './safe-url.js';
import type { Gadget } from './types/gadget.js';

export const IMAGE_WIDTHS = [320, 480, 640, 800] as const;
export const SQUARE_WIDTHS = [320, 480, 600] as const;

export const CARD_SIZES =
  '(width >= 73rem) 13.5rem, (width >= 64rem) 30vw, (width >= 54rem) 26vw, (width >= 36rem) 41vw, 87vw';

export const DEFAULT_WIDTH = 640;
const PHOTO_ID = /^g\d+$/;

export function buildImagePath(id: string, width: number): string {
  return `images/${encodeURIComponent(id)}-${String(width)}.webp`;
}

export function buildSrcset(id: string, widths: readonly number[]): string {
  return widths.map((width) => `${buildImagePath(id, width)} ${String(width)}w`).join(', ');
}

export function buildSquareSrcset(id: string): string {
  return buildSrcset(`${id}-square`, SQUARE_WIDTHS);
}

export function isPhotoId(id: string | null): id is string {
  return id !== null && PHOTO_ID.test(id);
}

export function getPhotoUrl({ image }: Pick<Gadget, 'image'>, baseUrl: string): string | null {
  return image === null ? null : toSafeUrl(image, baseUrl);
}

export function hasImageSet({ id, image }: Pick<Gadget, 'id' | 'image'>): boolean {
  return image === buildImagePath(id, DEFAULT_WIDTH);
}
