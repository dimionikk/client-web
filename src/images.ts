import type { Gadget } from './types/gadget.js';

export const IMAGE_WIDTHS = [320, 480, 640, 800] as const;
export const SQUARE_WIDTHS = [320, 480, 600] as const;

export const CARD_SIZES =
  '(width >= 73rem) 13.5rem, (width >= 64rem) 30vw, (width >= 54rem) 26vw, (width >= 36rem) 41vw, 87vw';

const DEFAULT_WIDTH = 640;

export function buildImagePath(id: string, width: number): string {
  return `images/${encodeURIComponent(id)}-${width}.webp`;
}

export function buildSrcset(id: string, widths: readonly number[]): string {
  return widths
    .map((width) => `${buildImagePath(id, width)} ${width}w`)
    .join(', ');
}

export function buildSquareSrcset(id: string): string {
  return buildSrcset(`${id}-square`, SQUARE_WIDTHS);
}

export function hasImageSet({ id, image }: Pick<Gadget, 'id' | 'image'>): boolean {
  return image === buildImagePath(id, DEFAULT_WIDTH);
}
